import axiosInstance from '../api/axios.config';

class AdminRepository {
    async getLotteryStats() {
        try {
            const response = await axiosInstance.get('/admin/stats');
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                stats: null
            };
        }
    }

    async getRecentWinners() {
        try {
            const response = await axiosInstance.get('/admin/winners');
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                winners: []
            };
        }
    }

    async getUsers(params = {}) {
        try {
            const response = await axiosInstance.get('/admin/users', { params });
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                users: [],
                pagination: null,
                stats: null,
            };
        }
    }

    async updateUserStatus(userId, status) {
        try {
            const response = await axiosInstance.patch(`/admin/users/${userId}/status`, { status });
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
            };
        }
    }

    async deleteUser(userId) {
        try {
            const response = await axiosInstance.delete(`/admin/users/${userId}`);
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
            };
        }
    }
}

export default new AdminRepository();
