const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const db = require('../config/database');

// Get referrer by username (for registration - checks referral limits)
router.get('/referrer/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    // Accept both H12345678 format and regular usernames
    if (!username) {
      return res.status(400).json({
        success: false,
        message: 'Username is required'
      });
    }

    // Find user by username
    const users = await db.query(`
      SELECT u.id, u.name, up.username, up.phone, up.address
      FROM users u 
      JOIN user_profiles up ON u.id = up.user_id 
      WHERE up.username = ? AND u.role = 'user'
    `, [username]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Referrer not found'
      });
    }

    const referrer = users[0];

    // Check how many level 1 referrals this user has
    const level1Count = await db.query(`
      SELECT COUNT(*) as count 
      FROM user_network 
      WHERE upline_id = ? AND level = 1
    `, [referrer.id]);

    const level1Referrals = level1Count[0].count;
    const hasCompleted3Level1 = level1Referrals >= 3;

    if (hasCompleted3Level1) {
      return res.status(404).json({
        success: false,
        message: 'User has completed 3 people in level 1'
      });
    }

    res.json({
      success: true,
      message: 'Referrer found',
      data: {
        id: referrer.id,
        name: referrer.name,
        username: referrer.username,
        phone: referrer.phone,
        address: referrer.address,
        posting_name: referrer.name,
        level1_count: level1Referrals,
        completed_level1: hasCompleted3Level1
      }
    });

  } catch (error) {
    console.error('Get referrer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get referrer information'
    });
  }
});

// Get user by username (for E-PIN transfers - no referral limits)
router.get('/username/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    if (!username) {
      return res.status(400).json({
        success: false,
        message: 'Username is required'
      });
    }

    // Find user by username
    const users = await db.query(`
      SELECT u.id, u.name, up.username, up.phone, up.address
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
});

// Get user profile by ID (protected)
router.get('/profile/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Only allow users to access their own profile or admins to access any profile
    if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const users = await db.query(`
      SELECT u.id, u.name, u.email, u.role, u.created_at, up.username, up.phone, up.address
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = ?
    `, [id]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile'
    });
  }
});

// Get user network (downline) - protected
router.get('/network/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Only allow users to access their own network or admins to access any network
    if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get user's downline with active status
    const downline = await db.query(`
      SELECT u.id, u.name, up.username, un.level, un.created_at,
             -- Check if user has completed both required payments (₹200 direct + ₹300 upline)
             CASE 
               WHEN (
                 -- Check for completed ₹200 direct payment
                 (SELECT COUNT(*) FROM pending_payments p1 
                  WHERE p1.user_id = u.id 
                  AND p1.payment_type = 'direct' 
                  AND p1.amount = 200 
                  AND p1.status IN ('approved')) > 0
                 AND 
                 -- Check for completed ₹300 upline payment
                 (SELECT COUNT(*) FROM pending_payments p2 
                  WHERE p2.user_id = u.id 
                  AND p2.payment_type = 'upline' 
                  AND p2.amount = 300 
                  AND p2.status IN ('approved', 'paid')) > 0
               ) THEN 1 ELSE 0 
             END as is_active
      FROM user_network un
      JOIN users u ON un.user_id = u.id
      JOIN user_profiles up ON u.id = up.user_id
      WHERE un.upline_id = ?
      ORDER BY un.level, un.created_at
    `, [id]);

    // Get user's upline
    const upline = await db.query(`
      SELECT u.id, u.name, up.username, un.level
      FROM user_network un
      JOIN users u ON un.upline_id = u.id
      JOIN user_profiles up ON u.id = up.user_id
      WHERE un.user_id = ?
    `, [id]);

    res.json({
      success: true,
      data: {
        upline: upline.length > 0 ? upline[0] : null,
        downline: downline
      }
    });

  } catch (error) {
    console.error('Get user network error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user network'
    });
  }
});

// Get all users (admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    const users = await db.query(`
      SELECT u.id, u.name, u.email, u.role, u.created_at, up.username, up.phone
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      ORDER BY u.created_at DESC
    `);

    res.json({
      success: true,
      data: users
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    });
  }
});

// User Settings Endpoints

// Get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const users = await db.query(`
      SELECT u.id, u.name, u.email, u.created_at,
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
    
    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        phone: user.phone,
        address: user.address,
        upi_id: user.upi_id,
        created_at: user.created_at
      }
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile'
    });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, upi_id } = req.body;
    
    // Validate inputs
    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name must be at least 2 characters long'
      });
    }
    
    if (phone && !/^\+?[\d\s\-\(\)]{10,}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number'
      });
    }
    
    // Update user name in users table
    await db.query(`
      UPDATE users 
      SET name = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [name.trim(), userId]);
    
    // Update profile information in user_profiles table
    await db.query(`
      UPDATE user_profiles 
      SET phone = ?, address = ?, upi_id = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE user_id = ?
    `, [phone, address, upi_id, userId]);
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        name: name.trim(),
        phone,
        address,
        upi_id
      }
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Change user password
router.post('/change-password', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;
    
    // Validate inputs
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }
    
    // Get current user with password
    const users = await db.query(`
      SELECT id, name, email, password 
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
    
    // Verify current password
    const bcrypt = require('bcryptjs');
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    // Hash new password
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // Update password
    await db.query(`
      UPDATE users 
      SET password = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [hashedNewPassword, userId]);
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
});

module.exports = router; 