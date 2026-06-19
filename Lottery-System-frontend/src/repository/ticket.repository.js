import axiosInstance from '../api/axios.config';

class TicketRepository {
    async buyTicket(ticketData) {
        try {
            const response = await axiosInstance.post('/tickets/buy', ticketData);
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                ticket: null
            };
        }
    }

    async getMyTickets(limit = 10, page = 1, filter = 'all') {
        try {
            const response = await axiosInstance.get('/tickets/my-tickets', {
                params: { limit, page, filter }
            });
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                tickets: []
            };
        }
    }

    async getTicketById(id) {
        try {
            const response = await axiosInstance.get(`/tickets/${id}`);
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                ticket: null
            };
        }
    }

    async getTicketStats() {
        try {
            const response = await axiosInstance.get('/tickets/stats');
            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || error.message,
                stats: null
            };
        }
    }
}

export default new TicketRepository();
