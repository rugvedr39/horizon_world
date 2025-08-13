const db = require('../config/database');
const earningsController = require('./earningsController');

class PaymentController {
  // Get user payments
  async getUserPayments(req, res) {
    try {
      const userId = req.user.id;
      
      const payments = await db.query(`
        SELECT DISTINCT
          pp.*,
          u.name as user_name,
          up.username,
          r.name as recipient_name,
          rp.username as recipient_username,
          CASE 
            WHEN pp.recipient_id IS NULL THEN 'company@horizonworld'
            ELSE rp.upi_id 
          END as upi_id
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN users r ON pp.recipient_id = r.id
        LEFT JOIN user_profiles rp ON r.id = rp.user_id
        WHERE pp.user_id = ?
        ORDER BY pp.created_at DESC
      `, [userId]);

      res.json({
        success: true,
        payments
      });

    } catch (error) {
      console.error('Get user payments error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get payments'
      });
    }
  }

  // Get pending payments for a user (frontend expects this)
  async getPendingPayments(req, res) {
    try {
      const { user_id } = req.body;
      
      const payments = await db.query(`
        SELECT DISTINCT
          pp.*,
          u.name as user_name,
          up.username,
          r.name as recipient_name,
          rp.username as recipient_username,
          CASE 
            WHEN pp.recipient_id IS NULL THEN 'company@horizonworld'
            ELSE rp.upi_id 
          END as upi_id
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN users r ON pp.recipient_id = r.id
        LEFT JOIN user_profiles rp ON r.id = rp.user_id
        WHERE pp.user_id = ? AND pp.status IN ('pending', 'paid')
        ORDER BY pp.created_at DESC
      `, [user_id]);

      res.json({
        success: true,
        payments
      });

    } catch (error) {
      console.error('Get pending payments error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get pending payments'
      });
    }
  }

  // Submit UTR number for a payment
  async submitUtr(req, res) {
    try {
      const { payment_id, utr_number } = req.body;
      const userId = req.user.id;

      // Get payment
      const payments = await db.query('SELECT * FROM pending_payments WHERE id = ? AND user_id = ?', [payment_id, userId]);
      
      if (payments.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      const payment = payments[0];

      if (payment.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Payment is not in pending status'
        });
      }

      // Update payment with UTR number and mark as paid
      await db.query(
        'UPDATE pending_payments SET utr_number = ?, status = ?, payment_date = NOW() WHERE id = ?',
        [utr_number, 'paid', payment_id]
      );

      res.json({
        success: true,
        message: 'UTR number submitted successfully'
      });

    } catch (error) {
      console.error('Submit UTR error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit UTR number'
      });
    }
  }

  // Get payments for approval (for upline users)
  async getPaymentsForApproval(req, res) {
    try {
      const { user_id } = req.body;
      
      const payments = await db.query(`
        SELECT 
          pp.*,
          u.name as payer_name,
          up.username as payer_username,
          r.name as recipient_name,
          rp.username as recipient_username
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN users r ON pp.recipient_id = r.id
        LEFT JOIN user_profiles rp ON r.id = rp.user_id
        WHERE pp.recipient_id = ? AND pp.status = 'paid'
        ORDER BY pp.payment_date DESC
      `, [user_id]);

      res.json({
        success: true,
        payments
      });

    } catch (error) {
      console.error('Get payments for approval error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get payments for approval'
      });
    }
  }

  // Approve payment (for upline users)
  async approvePayment(req, res) {
    try {
      const { payment_id, approved, approver_id } = req.body;

      // Get payment
      const payments = await db.query('SELECT * FROM pending_payments WHERE id = ?', [payment_id]);
      
      if (payments.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      const payment = payments[0];

      if (payment.status !== 'paid') {
        return res.status(400).json({
          success: false,
          message: 'Payment is not in paid status'
        });
      }

      // Update payment status
      const newStatus = approved ? 'approved' : 'rejected';
      await db.query(
        'UPDATE pending_payments SET status = ?, approved_at = NOW(), approved_by = ? WHERE id = ?',
        [newStatus, approver_id, payment_id]
      );

      // If payment is approved and has a recipient, process earnings
      if (approved && payment.recipient_id) {
        try {
          await earningsController.processEarnings(payment.recipient_id, payment.amount);
        } catch (earningsError) {
          console.error('Earnings processing error:', earningsError);
          // Don't fail the payment approval if earnings processing fails
        }
      }

      res.json({
        success: true,
        message: `Payment ${approved ? 'approved' : 'rejected'} successfully`
      });

    } catch (error) {
      console.error('Approve payment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to approve payment'
      });
    }
  }

  // Get user's help history (given and received helps)
  async getUserHelpHistory(req, res) {
    try {
      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status || '';
      const type = req.query.type || '';
      const search = req.query.search || '';
      const helpType = req.query.helpType || 'all'; // 'given', 'received', 'all'

      console.log(`Getting help history for user ${userId}, type: ${helpType}, page: ${page}`);

      let whereClause = '';
      let params = [];

      // Add filters
      if (status) {
        whereClause += ' AND pp.status = ?';
        params.push(status);
      }

      if (type) {
        whereClause += ' AND pp.payment_type = ?';
        params.push(type);
      }

      if (search) {
        const searchPattern = `%${search}%`;
        whereClause += ' AND (u.name LIKE ? OR up.username LIKE ? OR r.name LIKE ? OR rp.username LIKE ?)';
        params.push(searchPattern, searchPattern, searchPattern, searchPattern);
      }

      let helps = [];
      let total = 0;

      if (helpType === 'given' || helpType === 'all') {
        // Get given helps (payments sent by user)
        const givenQuery = `
          SELECT 
            pp.id,
            pp.payment_type,
            pp.amount,
            pp.status,
            pp.created_at as payment_date,
            pp.utr_number,
            'given' as help_type,
            u.name as payer_name,
            up.username as payer_username,
            r.name as recipient_name,
            rp.username as recipient_username,
            CASE 
              WHEN pp.payment_type = 'direct' THEN 'Direct Referral Help'
              WHEN pp.payment_type = 'upline' THEN 'Upline Help'
              WHEN pp.payment_type = 'company' THEN 'Company Help'
              WHEN pp.payment_type = 'level_plan_upline' THEN 'Level Plan Help'
              WHEN pp.payment_type = 'level4_bonus' THEN 'Level 4 Help'
              WHEN pp.payment_type = 'level5_bonus' THEN 'Level 5 Help'
              ELSE pp.payment_type
            END as help_description
          FROM pending_payments pp
          JOIN users u ON pp.user_id = u.id
          JOIN user_profiles up ON u.id = up.user_id
          LEFT JOIN users r ON pp.recipient_id = r.id
          LEFT JOIN user_profiles rp ON r.id = rp.user_id
          WHERE pp.user_id = ? ${whereClause}
        `;

        const givenParams = [userId, ...params];
        const givenHelps = await db.query(givenQuery, givenParams);
        
        if (helpType === 'given') {
          helps = givenHelps;
          total = givenHelps.length;
        } else {
          helps.push(...givenHelps);
        }
      }

      if (helpType === 'received' || helpType === 'all') {
        // Get received helps (payments received by user)
        const receivedQuery = `
          SELECT 
            pp.id,
            pp.payment_type,
            pp.amount,
            pp.status,
            pp.created_at as payment_date,
            pp.utr_number,
            'received' as help_type,
            u.name as payer_name,
            up.username as payer_username,
            r.name as recipient_name,
            rp.username as recipient_username,
            CASE 
              WHEN pp.payment_type = 'direct' THEN 'Direct Referral Help'
              WHEN pp.payment_type = 'upline' THEN 'Upline Help'
              WHEN pp.payment_type = 'company' THEN 'Company Help'
              WHEN pp.payment_type = 'level_plan_upline' THEN 'Level Plan Help'
              WHEN pp.payment_type = 'level4_bonus' THEN 'Level 4 Help'
              WHEN pp.payment_type = 'level5_bonus' THEN 'Level 5 Help'
              ELSE pp.payment_type
            END as help_description
          FROM pending_payments pp
          JOIN users u ON pp.user_id = u.id
          JOIN user_profiles up ON u.id = up.user_id
          LEFT JOIN users r ON pp.recipient_id = r.id
          LEFT JOIN user_profiles rp ON r.id = rp.user_id
          WHERE pp.recipient_id = ? ${whereClause}
        `;

        const receivedParams = [userId, ...params];
        const receivedHelps = await db.query(receivedQuery, receivedParams);
        
        if (helpType === 'received') {
          helps = receivedHelps;
          total = receivedHelps.length;
        } else {
          helps.push(...receivedHelps);
        }
      }

      // Sort by date and apply pagination
      helps.sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date));
      
      if (helpType === 'all') {
        total = helps.length;
      }
      
      const totalPages = Math.ceil(total / limit);
      const offset = (page - 1) * limit;
      const paginatedHelps = helps.slice(offset, offset + limit);

      // Get summary statistics
      const summaryQuery = `
        SELECT 
          'given' as type,
          COUNT(*) as count,
          COALESCE(SUM(amount), 0) as total_amount
        FROM pending_payments 
        WHERE user_id = ?
        UNION ALL
        SELECT 
          'received' as type,
          COUNT(*) as count,
          COALESCE(SUM(amount), 0) as total_amount
        FROM pending_payments 
        WHERE recipient_id = ?
      `;

      const summary = await db.query(summaryQuery, [userId, userId]);

      console.log(`Help history result: ${paginatedHelps.length} helps, total: ${total}`);

      res.json({
        success: true,
        helps: paginatedHelps,
        summary: {
          given: summary.find(s => s.type === 'given') || { count: 0, total_amount: 0 },
          received: summary.find(s => s.type === 'received') || { count: 0, total_amount: 0 }
        },
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });

    } catch (error) {
      console.error('Get user help history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get help history'
      });
    }
  }

  // Get payment history with pagination and filters
  async getPaymentHistory(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status;
      const type = req.query.type;
      const search = req.query.search;

      let whereClause = 'WHERE 1=1';
      let params = [];

      if (status) {
        whereClause += ' AND pp.status = ?';
        params.push(status);
      }

      if (type) {
        whereClause += ' AND pp.payment_type = ?';
        params.push(type);
      }

      if (search) {
        whereClause += ' AND (u.name LIKE ? OR up.username LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }

      // Get total count
      const countResult = await db.query(`
        SELECT COUNT(*) as total
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        ${whereClause}
      `, params);

      const total = countResult[0].total;
      const totalPages = Math.ceil(total / limit);
      const offset = (page - 1) * limit;

      // Get payments
      const payments = await db.query(`
        SELECT 
          pp.*,
          u.name as user_name,
          up.username,
          r.name as recipient_name,
          rp.username as recipient_username
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN users r ON pp.recipient_id = r.id
        LEFT JOIN user_profiles rp ON r.id = rp.user_id
        ${whereClause}
        ORDER BY pp.created_at DESC
        LIMIT ? OFFSET ?
      `, [...params, limit, offset]);

      res.json({
        success: true,
        payments,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });

    } catch (error) {
      console.error('Get payment history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get payment history'
      });
    }
  }

  // Get company payments for approval
  async getCompanyPaymentsForApproval(req, res) {
    try {
      const payments = await db.query(`
        SELECT 
          pp.*,
          u.name as user_name,
          up.username,
          r.name as recipient_name,
          rp.username as recipient_username
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN users r ON pp.recipient_id = r.id
        LEFT JOIN user_profiles rp ON r.id = rp.user_id
        WHERE pp.status = 'paid' AND (pp.payment_type = 'company' OR pp.recipient_id IS NULL)
        ORDER BY pp.payment_date DESC
      `);

      res.json({
        success: true,
        payments
      });

    } catch (error) {
      console.error('Get company payments error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get company payments'
      });
    }
  }

  // Approve company payment
  async approveCompanyPayment(req, res) {
    try {
      const { payment_id, approved, admin_id } = req.body;

      // Get payment
      const payments = await db.query('SELECT * FROM pending_payments WHERE id = ?', [payment_id]);
      
      if (payments.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      const payment = payments[0];

      if (payment.status !== 'paid') {
        return res.status(400).json({
          success: false,
          message: 'Payment is not in paid status'
        });
      }

      // Update payment status
      const newStatus = approved ? 'approved' : 'rejected';
      await db.query(
        'UPDATE pending_payments SET status = ?, approved_at = NOW(), approved_by = ? WHERE id = ?',
        [newStatus, admin_id, payment_id]
      );

      // If payment is approved and has a recipient, process earnings
      if (approved && payment.recipient_id) {
        try {
          await earningsController.processEarnings(payment.recipient_id, payment.amount);
        } catch (earningsError) {
          console.error('Earnings processing error:', earningsError);
          // Don't fail the payment approval if earnings processing fails
        }
      }

      res.json({
        success: true,
        message: `Company payment ${approved ? 'approved' : 'rejected'} successfully`
      });

    } catch (error) {
      console.error('Approve company payment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to approve company payment'
      });
    }
  }

  // Reject company payment
  async rejectCompanyPayment(req, res) {
    try {
      const { paymentId } = req.params;
      const adminId = req.user.id;

      // Get payment
      const payments = await db.query('SELECT * FROM pending_payments WHERE id = ?', [paymentId]);
      
      if (payments.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      const payment = payments[0];

      if (payment.status !== 'paid') {
        return res.status(400).json({
          success: false,
          message: 'Payment is not in paid status'
        });
      }

      // Update payment status
      await db.query(
        'UPDATE pending_payments SET status = ?, approved_at = NOW(), approved_by = ? WHERE id = ?',
        ['rejected', adminId, paymentId]
      );

      res.json({
        success: true,
        message: 'Payment rejected successfully'
      });

    } catch (error) {
      console.error('Reject payment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to reject payment'
      });
    }
  }

  // Update payment status to paid
  async updatePaymentStatus(req, res) {
    try {
      const { paymentId } = req.params;
      const userId = req.user.id;

      // Get payment
      const payments = await db.query('SELECT * FROM pending_payments WHERE id = ? AND user_id = ?', [paymentId, userId]);
      
      if (payments.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      const payment = payments[0];

      if (payment.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Payment is not in pending status'
        });
      }

      // Update payment status
      await db.query(
        'UPDATE pending_payments SET status = ?, payment_date = NOW() WHERE id = ?',
        ['paid', paymentId]
      );

      res.json({
        success: true,
        message: 'Payment status updated successfully'
      });

    } catch (error) {
      console.error('Update payment status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update payment status'
      });
    }
  }
}

module.exports = new PaymentController(); 