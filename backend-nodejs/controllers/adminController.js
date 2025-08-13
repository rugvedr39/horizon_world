const db = require('../config/database');

class AdminController {
  // Get admin settings
  async getSettings(req, res) {
    try {
      const settings = await db.query('SELECT * FROM admin_settings ORDER BY setting_key');
      
      res.json({
        success: true,
        settings
      });

    } catch (error) {
      console.error('Get settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get settings'
      });
    }
  }

  // Update admin settings
  async updateSettings(req, res) {
    try {
      const { settings } = req.body;

      if (!Array.isArray(settings)) {
        return res.status(400).json({
          success: false,
          message: 'Settings must be an array'
        });
      }

      for (const setting of settings) {
        await db.query(
          'UPDATE admin_settings SET setting_value = ?, updated_at = NOW() WHERE setting_key = ?',
          [setting.value, setting.key]
        );
      }

      res.json({
        success: true,
        message: 'Settings updated successfully'
      });

    } catch (error) {
      console.error('Update settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update settings'
      });
    }
  }

  // Get company UPI ID
  async getCompanyUpiId(req, res) {
    try {
      const settings = await db.query('SELECT setting_value FROM admin_settings WHERE setting_key = ?', ['company_upi_id']);
      
      res.json({
        success: true,
        company_upi_id: settings[0]?.setting_value || 'company@horizonworld'
      });

    } catch (error) {
      console.error('Get company UPI error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get company UPI ID'
      });
    }
  }

  // Get payment amounts
  async getPaymentAmounts(req, res) {
    try {
      const settings = await db.query('SELECT * FROM admin_settings WHERE setting_key IN (?, ?, ?)', 
        ['direct_payment_amount', 'upline_payment_amount', 'company_payment_amount']);
      
      const amounts = {
        direct: parseInt(settings.find(s => s.setting_key === 'direct_payment_amount')?.setting_value || 200),
        upline: parseInt(settings.find(s => s.setting_key === 'upline_payment_amount')?.setting_value || 300),
        company: parseInt(settings.find(s => s.setting_key === 'company_payment_amount')?.setting_value || 99)
      };

      res.json({
        success: true,
        amounts
      });

    } catch (error) {
      console.error('Get payment amounts error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get payment amounts'
      });
    }
  }

  // Get dashboard statistics
  async getDashboardStats(req, res) {
    try {
      // Get total users
      const totalUsersResult = await db.query('SELECT COUNT(*) as total_users FROM users');
      const totalUsers = totalUsersResult[0].total_users;

      // Get active users (users with approved payments)
      const activeUsersResult = await db.query(`
        SELECT COUNT(DISTINCT u.id) as active_users 
        FROM users u 
        JOIN user_profiles up ON u.id = up.user_id 
        JOIN pending_payments pp ON u.id = pp.user_id 
        WHERE pp.status = 'approved'
      `);
      const activeUsers = activeUsersResult[0].active_users;

      // Get pending payments count
      const pendingPaymentsResult = await db.query('SELECT COUNT(*) as pending_count FROM pending_payments WHERE status = "paid"');
      const pendingPayments = pendingPaymentsResult[0].pending_count;

      // Get total earnings (sum of all approved payments)
      const totalEarningsResult = await db.query('SELECT COALESCE(SUM(amount), 0) as total_earnings FROM pending_payments WHERE status = "approved"');
      const totalEarnings = totalEarningsResult[0].total_earnings;

      // Get recent activities
      const recentActivities = await db.query(`
        SELECT 
          pp.id,
          pp.payment_type,
          pp.amount,
          pp.status,
          pp.payment_date,
          u.name as user_name,
          up.username
        FROM pending_payments pp
        JOIN users u ON pp.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        ORDER BY pp.payment_date DESC
        LIMIT 10
      `);

      res.json({
        success: true,
        stats: {
          totalUsers: parseInt(totalUsers),
          activeUsers: parseInt(activeUsers),
          pendingPayments: parseInt(pendingPayments),
          totalEarnings: parseFloat(totalEarnings)
        },
        recentActivities
      });

    } catch (error) {
      console.error('Get dashboard stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get dashboard statistics'
      });
    }
  }

  // Get all users
  async getAllUsers(req, res) {
    try {
      const users = await db.query(`
        SELECT 
          u.id,
          u.name,
          u.email,
          u.role,
          u.created_at,
          up.username,
          up.phone,
          up.address,
          COUNT(pp.id) as total_payments,
          SUM(CASE WHEN pp.status = 'approved' THEN pp.amount ELSE 0 END) as total_earnings
        FROM users u
        LEFT JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN pending_payments pp ON u.id = pp.user_id
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `);

      res.json({
        success: true,
        users
      });

    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get users'
      });
    }
  }

  // Get MLM network structure
  async getNetworkStructure(req, res) {
    try {
      const network = await db.query(`
        SELECT 
          un.user_id,
          un.upline_id,
          un.level,
          u.name as user_name,
          up.username,
          upline.name as upline_name,
          upline_profile.username as upline_username
        FROM user_network un
        JOIN users u ON un.user_id = u.id
        JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN users upline ON un.upline_id = upline.id
        LEFT JOIN user_profiles upline_profile ON upline.id = upline_profile.user_id
        ORDER BY un.level, un.user_id
      `);

      res.json({
        success: true,
        network
      });

    } catch (error) {
      console.error('Get network structure error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get network structure'
      });
    }
  }

  // E-PIN Management Functions

  // Get E-PIN statistics
  async getEpinStats(req, res) {
    try {
      // Get overall E-PIN statistics
      const stats = await db.query(`
        SELECT 
          COUNT(*) as total_epins,
          SUM(CASE WHEN status = 'unused' THEN 1 ELSE 0 END) as unused_epins,
          SUM(CASE WHEN status = 'used' THEN 1 ELSE 0 END) as used_epins,
          SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired_epins,
          SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END) as blocked_epins
        FROM epins
      `);

      // Get E-PINs created today
      const todayStats = await db.query(`
        SELECT COUNT(*) as today_generated
        FROM epins 
        WHERE DATE(created_at) = CURDATE()
      `);

      // Get E-PINs used today
      const todayUsedStats = await db.query(`
        SELECT COUNT(*) as today_used
        FROM epins 
        WHERE DATE(used_at) = CURDATE()
      `);

      // Get top E-PIN allocators
      const topAllocators = await db.query(`
        SELECT u.name, up.username, COUNT(e.id) as epins_allocated
        FROM epins e
        JOIN users u ON e.allocated_to = u.id
        JOIN user_profiles up ON u.id = up.user_id
        WHERE e.allocated_to IS NOT NULL
        GROUP BY u.id, u.name, up.username
        ORDER BY epins_allocated DESC
        LIMIT 10
      `);

      res.json({
        success: true,
        data: {
          overall_stats: stats[0],
          today_generated: todayStats[0].today_generated,
          today_used: todayUsedStats[0].today_used,
          top_allocators: topAllocators
        }
      });

    } catch (error) {
      console.error('Get E-PIN stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get E-PIN statistics'
      });
    }
  }

  // Block/Unblock E-PIN
  async toggleEpinStatus(req, res) {
    try {
      const { epin_code, action } = req.body; // action: 'block' or 'unblock'

      if (!epin_code || !action) {
        return res.status(400).json({
          success: false,
          message: 'E-PIN code and action are required'
        });
      }

      if (!['block', 'unblock'].includes(action)) {
        return res.status(400).json({
          success: false,
          message: 'Action must be either "block" or "unblock"'
        });
      }

      // Check if E-PIN exists
      const epins = await db.query('SELECT * FROM epins WHERE epin_code = ?', [epin_code]);
      
      if (epins.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'E-PIN not found'
        });
      }

      const epin = epins[0];

      // Check if E-PIN is already used
      if (epin.status === 'used') {
        return res.status(400).json({
          success: false,
          message: 'Cannot modify used E-PIN'
        });
      }

      const newStatus = action === 'block' ? 'blocked' : 'unused';

      await db.query(
        'UPDATE epins SET status = ?, updated_at = NOW() WHERE epin_code = ?',
        [newStatus, epin_code]
      );

      res.json({
        success: true,
        message: `E-PIN ${action}ed successfully`,
        data: {
          epin_code: epin_code,
          old_status: epin.status,
          new_status: newStatus
        }
      });

    } catch (error) {
      console.error('Toggle E-PIN status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update E-PIN status'
      });
    }
  }

  // Get E-PIN usage report
  async getEpinUsageReport(req, res) {
    try {
      const { start_date, end_date, status } = req.query;

      let whereConditions = [];
      let queryParams = [];

      if (start_date) {
        whereConditions.push('e.created_at >= ?');
        queryParams.push(start_date);
      }

      if (end_date) {
        whereConditions.push('e.created_at <= ?');
        queryParams.push(end_date + ' 23:59:59');
      }

      if (status) {
        whereConditions.push('e.status = ?');
        queryParams.push(status);
      }

      const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

      const report = await db.query(`
        SELECT 
          e.epin_code,
          e.status,
          e.created_at,
          e.used_at,
          e.expires_at,
          g.name as generated_by_name,
          a.name as allocated_to_name,
          u.name as used_by_name,
          up_allocated.username as allocated_to_username,
          up_used.username as used_by_username
        FROM epins e
        LEFT JOIN users g ON e.generated_by = g.id
        LEFT JOIN users a ON e.allocated_to = a.id
        LEFT JOIN users u ON e.used_by = u.id
        LEFT JOIN user_profiles up_allocated ON a.id = up_allocated.user_id
        LEFT JOIN user_profiles up_used ON u.id = up_used.user_id
        ${whereClause}
        ORDER BY e.created_at DESC
      `, queryParams);

      res.json({
        success: true,
        data: {
          total_records: report.length,
          filters_applied: {
            start_date: start_date || null,
            end_date: end_date || null,
            status: status || null
          },
          report: report
        }
      });

    } catch (error) {
      console.error('Get E-PIN usage report error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate E-PIN usage report'
      });
    }
  }

  // Get user by username (Admin only) - for E-PIN allocation
  async getUserByUsername(req, res) {
    try {
      const { username } = req.params;

      if (!username) {
        return res.status(400).json({
          success: false,
          message: 'Username is required'
        });
      }

      // Find user by username without referral restrictions
      const users = await db.query(`
        SELECT u.id, u.name, u.email, up.username, up.phone, up.address
        FROM users u 
        JOIN user_profiles up ON u.id = up.user_id 
        WHERE up.username = ? AND u.role = 'user'
      `, [username]);

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const user = users[0];

      res.json({
        success: true,
        message: 'User found',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          username: user.username,
          phone: user.phone,
          address: user.address
        }
      });

    } catch (error) {
      console.error('Get user by username error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user information'
      });
    }
  }

  // Get all users with search and pagination (Admin only)
  async getAllUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const search = req.query.search || '';
      const status = req.query.status || ''; // 'active', 'inactive', or ''
      const role = req.query.role || ''; // 'user', 'admin', or ''
      
      const offset = (page - 1) * limit;
      
      let whereClause = 'WHERE 1=1';
      let queryParams = [];
      
      // Add search filter
      if (search) {
        whereClause += ` AND (u.name LIKE ? OR u.email LIKE ? OR up.username LIKE ? OR up.phone LIKE ?)`;
        const searchTerm = `%${search}%`;
        queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
      }
      
      // Add role filter
      if (role) {
        whereClause += ` AND u.role = ?`;
        queryParams.push(role);
      }

      // Build the main query with direct interpolation for LIMIT/OFFSET
      // Use DISTINCT to prevent duplicates from potential multiple user_network entries
      const usersQuery = `
        SELECT DISTINCT u.id, u.name, u.email, u.role, u.created_at, u.updated_at,
               up.username, up.phone, up.address, up.upi_id,
               -- Calculate active status (completed both payments)
               CASE 
                 WHEN (
                   (SELECT COUNT(*) FROM pending_payments p1 
                    WHERE p1.user_id = u.id 
                    AND p1.payment_type = 'direct' 
                    AND p1.amount = 200 
                    AND p1.status = 'approved') > 0
                   AND 
                   (SELECT COUNT(*) FROM pending_payments p2 
                    WHERE p2.user_id = u.id 
                    AND p2.payment_type = 'upline' 
                    AND p2.amount = 300 
                    AND p2.status = 'approved') > 0
                 ) THEN 1 ELSE 0 
               END as is_active,
               -- Get network stats (use subquery to avoid join duplicates)
               (SELECT COALESCE(un.level, 0) FROM user_network un WHERE un.user_id = u.id LIMIT 1) as network_level,
               (SELECT un.upline_id FROM user_network un WHERE un.user_id = u.id LIMIT 1) as upline_id,
               (SELECT COUNT(*) FROM user_network sub_un WHERE sub_un.upline_id = u.id) as direct_referrals
        FROM users u 
        LEFT JOIN user_profiles up ON u.id = up.user_id 
        ${whereClause}
        ORDER BY u.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `;
      
      const countQuery = `
        SELECT COUNT(DISTINCT u.id) as total 
        FROM users u 
        LEFT JOIN user_profiles up ON u.id = up.user_id 
        ${whereClause}
      `;
      
      console.log('Executing users query:', usersQuery);
      console.log('With parameters:', queryParams);
      
      const users = await db.query(usersQuery, queryParams);
      const countResult = await db.query(countQuery, queryParams);
      
      let filteredUsers = users;
      
      // Apply status filter
      if (status === 'active') {
        filteredUsers = users.filter(user => user.is_active === 1);
      } else if (status === 'inactive') {
        filteredUsers = users.filter(user => user.is_active === 0);
      }
      
      const totalCount = countResult[0].total;
      
      res.json({
        success: true,
        data: {
          users: filteredUsers,
          pagination: {
            current_page: page,
            per_page: limit,
            total: totalCount,
            total_pages: Math.ceil(totalCount / limit)
          }
        }
      });

    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get users'
      });
    }
  }

  // Get user details (Admin only)
  async getUserDetails(req, res) {
    try {
      const { userId } = req.params;
      
      // Get user basic info
      const users = await db.query(`
        SELECT u.id, u.name, u.email, u.role, u.created_at, u.updated_at,
               up.username, up.phone, up.address, up.upi_id
        FROM users u 
        LEFT JOIN user_profiles up ON u.id = up.user_id 
        WHERE u.id = ?
      `, [userId]);
      
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      const user = users[0];
      
      // Get network info
      const networkInfo = await db.query(`
        SELECT un.level, un.upline_id, un.created_at as joined_network,
               upline_user.name as upline_name, upline_profile.username as upline_username
        FROM user_network un
        LEFT JOIN users upline_user ON un.upline_id = upline_user.id
        LEFT JOIN user_profiles upline_profile ON upline_user.id = upline_profile.user_id
        WHERE un.user_id = ?
      `, [userId]);
      
      // Get referrals count
      const referralsCount = await db.query(`
        SELECT COUNT(*) as total_referrals 
        FROM user_network 
        WHERE upline_id = ?
      `, [userId]);
      
      // Get payments info
      const payments = await db.query(`
        SELECT payment_type, amount, status, created_at, utr_number, payment_date
        FROM pending_payments 
        WHERE user_id = ? 
        ORDER BY created_at DESC
      `, [userId]);
      
      // Get earnings info
      const earnings = await db.query(`
        SELECT current_earnings, cycle_number, completed_at
        FROM user_earnings 
        WHERE user_id = ? 
        ORDER BY cycle_number DESC
      `, [userId]);
      
      res.json({
        success: true,
        data: {
          user,
          network: networkInfo[0] || null,
          referrals_count: referralsCount[0].total_referrals,
          payments,
          earnings
        }
      });

    } catch (error) {
      console.error('Get user details error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user details'
      });
    }
  }

  // Update user details (Admin only)
  async updateUser(req, res) {
    try {
      const { userId } = req.params;
      const { name, email, phone, address, upi_id, role } = req.body;
      
      await db.transaction(async (connection) => {
        // Update users table
        await connection.execute(
          'UPDATE users SET name = ?, email = ?, role = ?, updated_at = NOW() WHERE id = ?',
          [name, email, role, userId]
        );
        
        // Update user_profiles table
        await connection.execute(
          'UPDATE user_profiles SET phone = ?, address = ?, upi_id = ? WHERE user_id = ?',
          [phone, address, upi_id, userId]
        );
      });
      
      res.json({
        success: true,
        message: 'User updated successfully'
      });

    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user'
      });
    }
  }

  // Login as user (Admin only) - Generate token for the specified user
  async loginAsUser(req, res) {
    try {
      const { userId } = req.params;
      
      // Get user details
      const users = await db.query(`
        SELECT u.id, u.name, u.email, u.role, up.username
        FROM users u 
        LEFT JOIN user_profiles up ON u.id = up.user_id 
        WHERE u.id = ? AND u.role = 'user'
      `, [userId]);
      
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found or not a regular user'
        });
      }
      
      const user = users[0];
      
      // Generate JWT token for the user
      const jwt = require('jsonwebtoken');
      const token = jwt.sign(
        { 
          id: user.id, 
          email: user.email, 
          role: user.role,
          adminLogin: true, // Flag to indicate this is an admin login
          originalAdmin: req.user.id // Keep track of original admin
        },
        process.env.JWT_SECRET || 'your_jwt_secret_key',
        { expiresIn: '24h' }
      );
      
      res.json({
        success: true,
        message: `Successfully logged in as ${user.name}`,
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            username: user.username,
            role: user.role,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=667eea&color=ffffff`
          }
        }
      });

    } catch (error) {
      console.error('Login as user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to login as user'
      });
    }
  }

  // Change user password (Admin only)
  async changeUserPassword(req, res) {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;
      
      // Validate inputs
      if (!userId || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'User ID and new password are required'
        });
      }
      
      // Validate password strength
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long'
        });
      }
      
      // Check if user exists and is not an admin
      const users = await db.query(`
        SELECT id, name, email, role 
        FROM users 
        WHERE id = ?
      `, [userId]);
      
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      const user = users[0];
      
      // Prevent changing admin passwords (safety measure)
      if (user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Cannot change admin password through this endpoint'
        });
      }
      
      // Hash the new password
      const bcrypt = require('bcryptjs');
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
      
      // Update password in database
      await db.query(`
        UPDATE users 
        SET password = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `, [hashedPassword, userId]);
      
      // Log the password change
      console.log(`Admin ${req.user.id} changed password for user ${userId} (${user.name})`);
      
      res.json({
        success: true,
        message: `Password successfully changed for ${user.name}`,
        data: {
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          changedBy: req.user.name,
          changedAt: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Change user password error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to change user password'
      });
    }
  }

  // Delete user (Admin only)
  async deleteUser(req, res) {
    try {
      const { userId } = req.params;
      
      // Check if user exists and is not an admin
      const users = await db.query('SELECT role FROM users WHERE id = ?', [userId]);
      
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      if (users[0].role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Cannot delete admin users'
        });
      }
      
      await db.transaction(async (connection) => {
        // Delete related records first (due to foreign key constraints)
        await connection.execute('DELETE FROM user_network WHERE user_id = ?', [userId]);
        await connection.execute('DELETE FROM pending_payments WHERE user_id = ?', [userId]);
        await connection.execute('DELETE FROM user_earnings WHERE user_id = ?', [userId]);
        await connection.execute('DELETE FROM user_profiles WHERE user_id = ?', [userId]);
        
        // Finally delete the user
        await connection.execute('DELETE FROM users WHERE id = ?', [userId]);
      });
      
      res.json({
        success: true,
        message: 'User deleted successfully'
      });

    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete user'
      });
    }
  }

}

module.exports = new AdminController(); 