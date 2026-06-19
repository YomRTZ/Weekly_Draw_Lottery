import axiosInstance from '../api/axios.config';

class DrawRepository {
    async getCurrentDraw() {
        try {
            const response = await axiosInstance.get('/draws/current');
            return response.data;
        } catch (error) {
            // If user is not authenticated, return graceful default
            if (error.response?.status === 401 || error.response?.status === 404) {
                return {
                    success: true,
                    draw: null,
                    message: 'No active draw'
                };
            }
            return {
                success: false,
                message: error.response?.data?.message || error.message
            };
        }
    }

    async getDrawHistory(limit = 10, page = 1) {
        try {
            const response = await axiosInstance.get('/draws/history', {
                params: { limit, page }
            });
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                draws: []
            };
        }
    }

    async getDrawById(id) {
        try {
            const response = await axiosInstance.get(`/draws/${id}`);
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message
            };
        }
    }

    async createDraw(drawData) {
        try {
            const response = await axiosInstance.post('/draws/create', drawData);
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message
            };
        }
    }

    async runDraw(drawId) {
        try {
            const response = await axiosInstance.post('/draws/run', { drawId });
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message
            };
        }
    }
}

export default new DrawRepository();
