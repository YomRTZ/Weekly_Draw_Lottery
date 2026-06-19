import axiosInstance from '../api/axios.config';

class AuthRepository {
// Send OTP to email
    async sendOtp(email) {
        try {
            const response = await axiosInstance.post('/auth/send-otp', { email });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

 // Verify OTP

    async verifyOtp(email, otp) {
        try {
            const response = await axiosInstance.post('/auth/verify-otp', { email, otp });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

// Resend OTP
    async resendOtp(email) {
        try {
            const response = await axiosInstance.post('/auth/resend-otp', { email });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

// Logout user
    async logout() {
        try {
            const response = await axiosInstance.post('/auth/logout');
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    // Refresh token
    async refreshToken() {
        try {
            const response = await axiosInstance.post('/auth/refresh-token');
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

// Get user profile
    async getProfile() {
        try {
            const response = await axiosInstance.get('/auth/profile');
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

// Update user profile
    async updateProfile(userData) {
        try {
            const response = await axiosInstance.put('/auth/profile', userData);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

 // Handle API errors
    handleError(error) {
        if (error.response) {
            // Server responded with error
            const { data, status } = error.response;
            return {
                message: data.message || 'An error occurred',
                status,
                data: data
            };
        } else if (error.request) {
            // Request made but no response
            return {
                message: 'No response from server. Please check your connection.',
                status: 0
            };
        } else {
            // Request setup error
            return {
                message: error.message || 'Request failed',
                status: 0
            };
        }
    }
}

export default new AuthRepository();