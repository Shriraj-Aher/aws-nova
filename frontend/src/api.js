import axios from 'axios';

// API Gateway URL - Mock for now until deployed
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'; // Placeholder

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const apiService = {
    connectAccount: async (roleArn) => {
        // Just validating locally that we have an ARN, then triggering dashboard load
        // In a real app we might verify the role immediately.
        // For MVP, if we save it, the dashboard load will verify it.
        return new Promise(resolve => setTimeout(() => resolve({ data: { message: 'Stored Locally' } }), 500));
    },

    getDashboardData: async (roleArn) => {
        return api.post('/dashboard', { roleArn });
    },

    sendMessage: async (message, context) => {
        // Get roleArn from context or local storage to pass to chat if needed
        // For MVP, we'll pass the context directly
        const roleArn = localStorage.getItem('nova_role_arn');
        return api.post('/chat', {
            userId: "demo-user", // hardcoded for MVP
            message,
            context: { ...context, roleArn } // Pass roleArn so chat agent can use it if we expand functionality
        });
    }
};
