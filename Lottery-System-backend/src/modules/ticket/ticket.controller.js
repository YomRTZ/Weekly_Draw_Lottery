import * as ticketService from './ticket.service.js';
export const buyTicket = async (req, res) => {
    try {
        const quantity = req.body?.quantity ? Number(req.body.quantity) : 1;

        const result = await ticketService.buyTicketService(
            req.user._id,
            req.ip,
            req.get('user-agent'),
            quantity
        );

        return res.status(201).json({
            success: true,
            message: 'Ticket purchased successfully',
            tickets: result.tickets.map((t) => ({
                id: t._id,
                number: t.ticketNumber,
                price: t.price,
                draw: result.draw,
                status: t.status
            })),
            walletBalance: result.walletBalance,
            quantity
        });

    } catch (error) {
        console.error('Buy ticket error:', error);
        
        // Specific error messages
        if (error.message.includes('Insufficient balance')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        if (error.message.includes('No active draw')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        if (error.message.includes('already have a ticket')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to purchase ticket'
        });
    }
};

export const getMyTickets = async (req, res) => {
    try {
        const { drawId } = req.query;
        const tickets = await ticketService.getMyTicketsService(req.user._id, drawId);

        return res.json({
            success: true,
            tickets,
            count: tickets.length
        });
    } catch (error) {
        console.error('Get tickets error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get tickets'
        });
    }
};

export const getTicketById = async (req, res) => {
    try {
        const ticket = await ticketService.getTicketByIdService(req.params.id, req.user._id);

        return res.json({
            success: true,
            ticket
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const getTicketStats = async (req, res) => {
    try {
        const stats = await ticketService.getTicketStatsService(req.user._id);

        return res.json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('Get ticket stats error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get ticket stats'
        });
    }
};