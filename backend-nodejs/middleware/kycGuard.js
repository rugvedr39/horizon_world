const db = require('../config/database');

const kycGuard = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Get user's KYC status and registration time
        const [user] = await db.execute(
            'SELECT kyc_status, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (user.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const userData = user[0];
        const registrationTime = new Date(userData.created_at);
        const currentTime = new Date();
        const timeDiff = currentTime - registrationTime;
        const hoursLeft = 24 - (timeDiff / (1000 * 60 * 60));

        // Allow access if KYC is approved
        if (userData.kyc_status === 'approved') {
            return next();
        }

        // Allow access if within 24-hour grace period
        if (hoursLeft > 0) {
            return next();
        }

        // Block access if KYC is not approved and grace period expired
        res.status(403).json({
            success: false,
            message: 'KYC verification required',
            error: 'kyc_required',
            details: {
                kyc_status: userData.kyc_status,
                grace_period_expired: true,
                message: 'Please complete your KYC verification to access this feature'
            }
        });

    } catch (error) {
        console.error('KYC guard error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

module.exports = kycGuard;
