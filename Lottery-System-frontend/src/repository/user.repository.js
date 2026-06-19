import axiosInstance from '../api/axios.config';

class UserRepository {
    async getProfile() {
        try {
            const response = await axiosInstance.get('/user/profile');
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                user: null
            };
        }
    }

    async updateProfile(profileData) {
        try {
            const response = await axiosInstance.put('/user/profile', profileData);
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                user: null
            };
        }
    }

    async getWalletBalance() {
        try {
            const response = await axiosInstance.get('/user/wallet');
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                balance: 0
            };
        }
    }

    async creditWallet(amount) {
        try {
            const response = await axiosInstance.post('/user/wallet/credit', { amount });
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                balance: null
            };
        }
    }
}

export default new UserRepository();
