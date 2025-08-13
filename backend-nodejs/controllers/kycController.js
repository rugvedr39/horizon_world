const db = require('../config/database');

const kycController = {
    // Submit KYC form
    submitKYC: async (req, res) => {
        try {
            const userId = req.user.id;
            const {
                aadhaar_number,
                pan_number,
                full_name,
                date_of_birth,
                gender,
                address,
                city,
                state,
                pincode,
                bank_name,
                account_number,
                ifsc_code,
                nominee_name,
                nominee_relationship,
                nominee_phone
            } = req.body;

            // Validate required fields
            if (!aadhaar_number || !pan_number || !full_name || !date_of_birth || !gender || 
                !address || !city || !state || !pincode || !bank_name || !account_number || !ifsc_code) {
                return res.status(400).json({ success: false, message: 'All required fields must be provided' });
            }

            // Validate Aadhaar number (12 digits)
            if (!/^\d{12}$/.test(aadhaar_number)) {
                return res.status(400).json({ success: false, message: 'Invalid Aadhaar number format' });
            }

            // Validate PAN number (10 alphanumeric characters)
            if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan_number)) {
                return res.status(400).json({ success: false, message: 'Invalid PAN number format' });
            }

            // Check if user already has KYC submitted
            const [existingKYC] = await db.execute(
                'SELECT * FROM kyc_details WHERE user_id = ?',
                [userId]
            );

            if (existingKYC.length > 0) {
                return res.status(400).json({ success: false, message: 'KYC already submitted for this user' });
            }

            // Check if Aadhaar or PAN already exists
            const [existingAadhaar] = await db.execute(
                'SELECT * FROM kyc_details WHERE aadhaar_number = ?',
                [aadhaar_number]
            );

            if (existingAadhaar.length > 0) {
                return res.status(400).json({ success: false, message: 'Aadhaar number already registered' });
            }

            const [existingPAN] = await db.execute(
                'SELECT * FROM kyc_details WHERE pan_number = ?',
                [pan_number]
            );

            if (existingPAN.length > 0) {
                return res.status(400).json({ success: false, message: 'PAN number already registered' });
            }

            // Insert KYC details
            await db.execute(
                `INSERT INTO kyc_details (
                    user_id, aadhaar_number, pan_number, full_name, date_of_birth, gender,
                    address, city, state, pincode, bank_name, account_number, ifsc_code,
                    nominee_name, nominee_relationship, nominee_phone
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId, aadhaar_number, pan_number, full_name, date_of_birth, gender,
                    address, city, state, pincode, bank_name, account_number, ifsc_code,
                    nominee_name, nominee_relationship, nominee_phone
                ]
            );

            // Update user KYC status
            await db.execute(
                'UPDATE users SET kyc_status = ?, kyc_submitted_at = CURRENT_TIMESTAMP WHERE id = ?',
                ['submitted', userId]
            );

            res.json({ success: true, message: 'KYC submitted successfully' });
        } catch (error) {
            console.error('KYC submission error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },

    // Get KYC status for user
    getKYCStatus: async (req, res) => {
        try {
            const userId = req.user.id;

            const user = await db.query(
                'SELECT kyc_status, kyc_submitted_at, kyc_approved_at, kyc_rejected_at, kyc_rejection_reason, created_at FROM users WHERE id = ?',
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

            let kycData = null;
            if (userData.kyc_status === 'submitted' || userData.kyc_status === 'approved' || userData.kyc_status === 'rejected') {
                const kycDetails = await db.query(
                    'SELECT * FROM kyc_details WHERE user_id = ?',
                    [userId]
                );
                if (kycDetails.length > 0) {
                    kycData = kycDetails[0];
                }
            }

            res.json({
                success: true,
                data: {
                    kyc_status: userData.kyc_status,
                    kyc_submitted_at: userData.kyc_submitted_at,
                    kyc_approved_at: userData.kyc_approved_at,
                    kyc_rejected_at: userData.kyc_rejected_at,
                    kyc_rejection_reason: userData.kyc_rejection_reason,
                    registration_time: userData.created_at,
                    hours_left: Math.max(0, Math.ceil(hoursLeft)),
                    grace_period_active: hoursLeft > 0,
                    kyc_details: kycData
                }
            });
        } catch (error) {
            console.error('Get KYC status error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },

    // Admin: Get all KYC submissions
    getAllKYCSubmissions: async (req, res) => {
        try {
            const { page = 1, limit = 20, status = '', search = '' } = req.query;
            const offset = (page - 1) * limit;

            let whereClause = '';
            let params = [];

            if (status && status !== 'all') {
                whereClause += ' WHERE u.kyc_status = ?';
                params.push(status);
            }

            if (search) {
                const searchWhere = whereClause ? ' AND' : ' WHERE';
                whereClause += `${searchWhere} (u.name LIKE ? OR u.email LIKE ? OR u.username LIKE ? OR kd.aadhaar_number LIKE ? OR kd.pan_number LIKE ?)`;
                const searchTerm = `%${search}%`;
                params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
            }

            // Get total count
            const countResult = await db.query(
                `SELECT COUNT(DISTINCT u.id) as total FROM users u 
                 LEFT JOIN kyc_details kd ON u.id = kd.user_id${whereClause}`,
                params
            );

            const total = countResult[0].total;

            // Get KYC submissions with pagination
            const kycSubmissions = await db.query(
                `SELECT u.id, u.name, u.email, u.username, u.kyc_status, u.kyc_submitted_at, 
                        u.kyc_submitted_at, u.kyc_approved_at, u.kyc_rejected_at, u.kyc_rejection_reason, u.created_at,
                        kd.aadhaar_number, kd.pan_number, kd.full_name, kd.city, kd.state
                 FROM users u 
                 LEFT JOIN kyc_details kd ON u.id = kd.user_id${whereClause}
                 ORDER BY u.kyc_submitted_at DESC, u.created_at DESC
                 LIMIT ? OFFSET ?`,
                [...params, parseInt(limit), offset]
            );

            res.json({
                success: true,
                data: kycSubmissions,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            console.error('Get all KYC submissions error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },

    // Admin: Approve/Reject KYC
    updateKYCStatus: async (req, res) => {
        try {
            const { userId, status, rejection_reason } = req.body;

            if (!userId || !status) {
                return res.status(400).json({ success: false, message: 'User ID and status are required' });
            }

            if (!['approved', 'rejected'].includes(status)) {
                return res.status(400).json({ success: false, message: 'Invalid status. Must be approved or rejected' });
            }

            if (status === 'rejected' && !rejection_reason) {
                return res.status(400).json({ success: false, message: 'Rejection reason is required when rejecting KYC' });
            }

            const timestampColumn = status === 'approved' ? 'kyc_approved_at' : 'kyc_rejected_at';
            const rejectionReasonColumn = status === 'rejected' ? 'kyc_rejection_reason' : 'NULL';

            await db.execute(
                `UPDATE users SET kyc_status = ?, ${timestampColumn} = CURRENT_TIMESTAMP, 
                 kyc_rejection_reason = ? WHERE id = ?`,
                [status, rejection_reason || null, userId]
            );

            res.json({ 
                success: true, 
                message: `KYC ${status} successfully` 
            });
        } catch (error) {
            console.error('Update KYC status error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
};

module.exports = kycController;
