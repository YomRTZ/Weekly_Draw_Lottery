import * as drawService from './draw.service.js';

export const createDraw = async (req, res) => {
    try {
        const draw = await drawService.createDrawService();
        return res.status(201).json({
            success: true,
            message: 'Draw created successfully',
            draw
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getCurrentDraw = async (req, res) => {
    try {
        const draw = await drawService.getCurrentDrawService();
        return res.json({
            success: true,
            draw
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const runDraw = async (req, res) => {
    try {
        const result = await drawService.runDrawService();
        return res.json({
            success: true,
            message: 'Draw completed successfully',
            draw: result.draw,
            winningTicket: result.winningTicket,
            prizePool: result.prizePool
        });
    } catch (error) {
        console.error('Draw error:', error);
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getDrawHistory = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;
        
        const result = await drawService.getDrawHistoryService(limit, page);
        return res.json({
            success: true,
            ...result
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch draw history'
        });
    }
};

export const getDrawById = async (req, res) => {
    try {
        const draw = await drawService.getDrawByIdService(req.params.id);
        return res.json({
            success: true,
            draw
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};