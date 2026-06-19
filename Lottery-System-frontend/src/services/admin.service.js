import AdminRepository from '../repository/admin.repository';

class AdminService {
    async getLotteryStats() {
        try {
            const response = await AdminRepository.getLotteryStats();
            return {
                success: response.success !== false,
                data: response.stats || null,
                message: response.message,
            };
        } catch (error) {
            return { success: false, data: null, message: error.message || 'Failed to fetch lottery stats' };
        }
    }

    async getRecentWinners() {
        try {
            const response = await AdminRepository.getRecentWinners();
            return {
                success: response.success !== false,
                data: response.winners || [],
                message: response.message,
            };
        } catch (error) {
            return { success: false, data: [], message: error.message || 'Failed to fetch winners' };
        }
    }

    async getUsers(params = {}) {
        try {
            const response = await AdminRepository.getUsers(params);
            return {
                success: response.success !== false,
                data:       response.users      || [],
                pagination: response.pagination || null,
                stats:      response.stats      || null,
                message:    response.message,
            };
        } catch (error) {
            return { success: false, data: [], pagination: null, stats: null, message: error.message || 'Failed to fetch users' };
        }
    }

    async updateUserStatus(userId, status) {
        try {
            const response = await AdminRepository.updateUserStatus(userId, status);
            return {
                success: response.success !== false,
                data:    response.user || null,
                message: response.message,
            };
        } catch (error) {
            return { success: false, data: null, message: error.message || 'Failed to update user status' };
        }
    }

    async deleteUser(userId) {
        try {
            const response = await AdminRepository.deleteUser(userId);
            return {
                success: response.success !== false,
                message: response.message,
            };
        } catch (error) {
            return { success: false, message: error.message || 'Failed to delete user' };
        }
    }
}

export default new AdminService();
