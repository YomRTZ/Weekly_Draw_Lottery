import TicketRepository from '../repository/ticket.repository';

class TicketService {
    /**
     * Buy ticket
     */
    async buyTicket(ticketData) {
        try {
            const response = await TicketRepository.buyTicket(ticketData);
            console.log("ticketData",response);
            return {
                success: response.success !== false,
                data: response.ticket || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to buy ticket',
            };
        }
    }

    /**
     * Get my tickets
     */
    async getMyTickets(limit = 10, page = 1, filter = 'all') {
        try {
            const response = await TicketRepository.getMyTickets(limit, page, filter);
            return {
                success: response.success !== false,
                data: response.tickets || response.data || [],
                pagination: response.pagination || { page, limit, total: 0 },
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: [],
                message: error.message || 'Failed to fetch your tickets',
            };
        }
    }

    /**
     * Get ticket by ID
     */
    async getTicketById(id) {
        try {
            const response = await TicketRepository.getTicketById(id);
            return {
                success: response.success !== false,
                data: response.ticket || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to fetch ticket',
            };
        }
    }

    /**
     * Get ticket stats
     */
    async getTicketStats() {
        try {
            const response = await TicketRepository.getTicketStats();
            return {
                success: response.success !== false,
                data: response.stats || null,
                message: response.message,
            };
        } catch (error) {
            return {
                success: false,
                data: null,
                message: error.message || 'Failed to fetch ticket stats',
            };
        }
    }
}

export default new TicketService();
