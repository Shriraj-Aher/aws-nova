const { STSClient, AssumeRoleCommand } = require("@aws-sdk/client-sts");

exports.handler = async (event) => {
    const body = JSON.parse(event.body || "{}");
    const { roleArn } = body;

    if (!roleArn) {
        return {
            statusCode: 400,
            headers: { "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify({ error: "Role ARN is required" })
        };
    }

    try {
        const sts = new STSClient({});
        // Verify we can assume the role
        const assumedRole = await sts.send(new AssumeRoleCommand({
            RoleArn: roleArn,
            RoleSessionName: "NovaStudioVerify"
        }));

        // If successful, return success
        return {
            statusCode: 200,
            headers: { "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify({
                message: "Successfully connected to AWS Account",
                accountId: assumedRole.AssumedRoleUser.Arn.split(':')[4]
            })
        };

    } catch (error) {
        console.error("Connection Error:", error);
        return {
            statusCode: 400,
            headers: { "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify({
                error: "Failed to connect. Ensure the Role Trust Policy allows this account.",
                details: error.message
            })
        };
    }
};
