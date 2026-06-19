import UserRepository from '../repository/user.repository';

class UserService {
    /**
     * Get user profile
     */
    async getProfile() {
        try {
            const response = await UserRepository.getProfile();
            return {
                success: response.success !== false,
                data: response.user || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to fetch profile',
            };
        }
    }

    /**
     * Update user profile
     */
    async updateProfile(profileData) {
        try {
            const response = await UserRepository.updateProfile(profileData);
            return {
                success: response.success !== false,
                data: response.user || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to update profile',
            };
        }
    }

    /**
     * Get wallet balance
     */
    async getWalletBalance() {
        try {
            const response = await UserRepository.getWalletBalance();
            return {
                success: response.success !== false,
                data: response.balance || 0,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: 0,
                message: error.message || 'Failed to fetch wallet balance',
            };
        }
    }

    /**
     * Credit wallet
     */
    async creditWallet(amount) {
        try {
            const response = await UserRepository.creditWallet(amount);
            return {
                success: response.success !== false,
                data: response.balance || 0,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: 0,
                message: error.message || 'Failed to credit wallet',
            };
        }
    }
}

export default new UserService();
