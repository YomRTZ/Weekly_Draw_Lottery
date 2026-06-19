import User from "../../models/User.js";
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-__v');

        return res.json({
            success: true,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                walletBalance: user.walletBalance,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get profile'
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { email: email.toLowerCase().trim() },
            { new: true, runValidators: true }
        ).select('-__v');

        return res.json({
            success: true,
            message: 'Profile updated successfully',
            user
        });

    } catch (error) {
        console.error('Update profile error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    }
};