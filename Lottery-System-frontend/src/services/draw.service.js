import DrawRepository from '../repository/draw.repository';

class DrawService {
    /**
     * Get current draw
     */
    async getCurrentDraw() {
        try {
            const response = await DrawRepository.getCurrentDraw();
            return {
                success: response.success !== false,
                data: response.draw || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to fetch current draw',
            };
        }
    }

    /**
     * Get draw history
     */
    async getDrawHistory(limit = 10, page = 1) {
        try {
            const response = await DrawRepository.getDrawHistory(limit, page);
            return {
                success: response.success !== false,
                data: response.draws || response.data || [],
                pagination: response.pagination || { page, limit, total: 0 },
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: [],
                message: error.message || 'Failed to fetch draw history',
            };
        }
    }

    /**
     * Get draw by ID
     */
    async getDrawById(id) {
        try {
            const response = await DrawRepository.getDrawById(id);
            return {
                success: response.success !== false,
                data: response.draw || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to fetch draw',
            };
        }
    }

    /**
     * Create draw (admin only)
     */
    async createDraw(drawData) {
        try {
            const response = await DrawRepository.createDraw(drawData);
            return {
                success: response.success !== false,
                data: response.draw || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to create draw',
            };
        }
    }

    /**
     * Run draw (admin only)
     */
    async runDraw(drawId) {
        try {
            const response = await DrawRepository.runDraw(drawId);
            return {
                success: response.success !== false,
                data: response.draw || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to run draw',
            };
        }
    }
}

export default new DrawService();
