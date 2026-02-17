const { STSClient, AssumeRoleCommand } = require("@aws-sdk/client-sts");
const { CostExplorerClient, GetCostAndUsageCommand } = require("@aws-sdk/client-cost-explorer");
const { EC2Client, DescribeInstancesCommand } = require("@aws-sdk/client-ec2");
const { RDSClient, DescribeDBInstancesCommand } = require("@aws-sdk/client-rds");

exports.handler = async (event) => {
    // Mock data for MVP if no role provided or if running locally
    let body = {};
    try {
        body = JSON.parse(event.body || "{}");
    } catch (e) {
        console.log("Failed to parse body:", e);
    }

    const roleArn = body.roleArn;

    if (!roleArn) {
        console.log("No Role ARN provided, returning mock data");
        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "OPTIONS,POST"
            },
            body: JSON.stringify({
                mock: true,
                cost: { total: "125.50", currency: "USD", topServices: [{ name: "EC2", amount: "80.00" }, { name: "RDS", amount: "30.00" }] },
                resources: { ec2Count: 5, rdsCount: 2 }
            })
        };
    }

    try {
        // assume role
        const sts = new STSClient({});
        const assumedRole = await sts.send(new AssumeRoleCommand({
            RoleArn: roleArn,
            RoleSessionName: "NovaStudioSession"
        }));

        const credentials = {
            accessKeyId: assumedRole.Credentials.AccessKeyId,
            secretAccessKey: assumedRole.Credentials.SecretAccessKey,
            sessionToken: assumedRole.Credentials.SessionToken
        };

        // Parallel fetch
        const ce = new CostExplorerClient({ credentials });
        const ec2 = new EC2Client({ credentials });
        const rds = new RDSClient({ credentials });

        const start = new Date();
        start.setDate(1); // 1st of current month
        const end = new Date();
        const dateStr = d => d.toISOString().split('T')[0];

        const [costData, ec2Data, rdsData] = await Promise.all([
            ce.send(new GetCostAndUsageCommand({
                TimePeriod: { Start: dateStr(start), End: dateStr(end) },
                Granularity: "MONTHLY",
                Metrics: ["UnblendedCost"],
                GroupBy: [{ Type: "DIMENSION", Key: "SERVICE" }]
            })),
            ec2.send(new DescribeInstancesCommand({})),
            rds.send(new DescribeDBInstancesCommand({}))
        ]);

        // Process Cost
        const total = costData.ResultsByTime[0]?.Total?.UnblendedCost?.Amount || "0";
        // basic sort for top services
        const top = costData.ResultsByTime[0]?.Groups?.map(g => ({
            name: g.Keys[0],
            amount: g.Metrics.UnblendedCost.Amount
        })).sort((a, b) => b.amount - a.amount).slice(0, 3) || [];

        // Process Resources
        let ec2Count = 0;
        ec2Data.Reservations.forEach(r => ec2Count += r.Instances.length);
        const rdsCount = rdsData.DBInstances.length;

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "OPTIONS,POST"
            },
            body: JSON.stringify({
                cost: { total, topServices: top },
                resources: { ec2Count, rdsCount }
            })
        };

    } catch (error) {
        console.error("Dashboard Error:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify({ error: error.message })
        };
    }
};
