const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

class AuthController {

  // Register new user
  async register(req, res) {
    try {
      const { name, email, password, phone, address, upi_id, referrer_username, epin_code } = req.body;

      // Validate input
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, and password are required'
        });
      }

      // Validate E-PIN
      if (!epin_code) {
        return res.status(400).json({
          success: false,
          message: 'E-PIN code is required for registration'
        });
      }

      // Check E-PIN validity
      const epins = await db.query(`
        SELECT id, epin_code, status, allocated_to, used_by, expires_at
        FROM epins 
        WHERE epin_code = ?
      `, [epin_code]);

      if (epins.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid E-PIN code'
        });
      }

      const epin = epins[0];

      // Check if E-PIN is already used
      if (epin.status === 'used') {
        return res.status(400).json({
          success: false,
          message: 'E-PIN has already been used'
        });
      }

      // Check if E-PIN is blocked
      if (epin.status === 'blocked') {
        return res.status(400).json({
          success: false,
          message: 'E-PIN is blocked'
        });
      }

      // Check if E-PIN is expired
      if (epin.expires_at && new Date(epin.expires_at) < new Date()) {
        return res.status(400).json({
          success: false,
          message: 'E-PIN has expired'
        });
      }

      // Check if user already exists
      const existingUsers = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      if (existingUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Generate username
      const generateUsername = () => {
        const randomNum = Math.floor(Math.random() * 90000000) + 10000000;
        return `H${randomNum}`;
      };

      let username;
      let isUnique = false;
      while (!isUnique) {
        username = generateUsername();
        const existingUsernames = await db.query('SELECT * FROM user_profiles WHERE username = ?', [username]);
        if (existingUsernames.length === 0) {
          isUnique = true;
        }
      }

      // Get admin settings for payment amounts
      const settings = await db.query('SELECT * FROM admin_settings WHERE setting_key IN (?, ?, ?)', 
        ['direct_payment_amount', 'upline_payment_amount', 'company_payment_amount']);
      
      const directAmount = settings.find(s => s.setting_key === 'direct_payment_amount')?.setting_value || 200;
      const uplineAmount = settings.find(s => s.setting_key === 'upline_payment_amount')?.setting_value || 300;
      const companyAmount = settings.find(s => s.setting_key === 'company_payment_amount')?.setting_value || 99;

      // Get company UPI ID
      const companyUpiSetting = await db.query('SELECT setting_value FROM admin_settings WHERE setting_key = ?', ['company_upi_id']);
      const companyUpiId = companyUpiSetting[0]?.setting_value || 'company@horizonworld';

      await db.transaction(async (connection) => {
        // Create user
        const [userResult] = await connection.execute(
          'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
          [name, email, hashedPassword]
        );
        const userId = userResult.insertId;

        // Create user profile
        await connection.execute(
          'INSERT INTO user_profiles (user_id, username, phone, address, upi_id) VALUES (?, ?, ?, ?, ?)',
          [userId, username, phone || null, address || null, upi_id || null]
        );

        // Find referrer for manual network placement (if provided)
        let referrerId = null;
        let referrerUpiId = null;
        let uplineLevel = 0;
        
        // Find referrer's referrer for upline payment
        let referrerReferrerId = null;
        let referrerReferrerUpiId = null;
        
        if (referrer_username) {
          const referrerUser = await connection.execute(
            'SELECT u.id, up.upi_id, COALESCE(un.level, 0) as level, un.upline_id FROM users u JOIN user_profiles up ON u.id = up.user_id LEFT JOIN user_network un ON u.id = un.user_id WHERE up.username = ? AND u.role = "user"',
            [referrer_username]
          );
          
          if (referrerUser[0].length > 0) {
            referrerId = referrerUser[0][0].id;
            referrerUpiId = referrerUser[0][0].upi_id;
            uplineLevel = referrerUser[0][0].level;
            
            // Get referrer's referrer (upline) for upline payment
            const referrerUplineId = referrerUser[0][0].upline_id;
            if (referrerUplineId) {
              const referrerReferrerUser = await connection.execute(
                'SELECT u.id, up.upi_id FROM users u JOIN user_profiles up ON u.id = up.user_id WHERE u.id = ? AND u.role = "user"',
                [referrerUplineId]
              );
              
              if (referrerReferrerUser[0].length > 0) {
                referrerReferrerId = referrerReferrerUser[0][0].id;
                referrerReferrerUpiId = referrerReferrerUser[0][0].upi_id;
              }
            }
          }
        }

        // Create network entries for upline chain (up to level 5)
        if (referrerId) {
          let currentUplineId = referrerId;
          
          // Create entries for levels 1-5 representing the upline chain
          for (let levelNum = 1; levelNum <= 5; levelNum++) {
            if (!currentUplineId) break; // No more uplines in chain
            
            // Insert network relationship for this level
            await connection.execute(
              'INSERT INTO user_network (user_id, upline_id, level) VALUES (?, ?, ?)',
              [userId, currentUplineId, levelNum]
            );
            
            // Get the next upline in the chain
            if (levelNum < 5) {
              const nextUplineQuery = await connection.execute(
                'SELECT upline_id FROM user_network WHERE user_id = ? AND level = 1',
                [currentUplineId]
              );
              
              if (nextUplineQuery[0].length > 0 && nextUplineQuery[0][0].upline_id) {
                currentUplineId = nextUplineQuery[0][0].upline_id;
              } else {
                currentUplineId = null; // No more uplines
              }
            }
          }
        } else {
          // If no referrer, create only level 1 entry with null upline
          await connection.execute(
            'INSERT INTO user_network (user_id, upline_id, level) VALUES (?, ?, ?)',
            [userId, null, 1]
          );
        }

        // Mark E-PIN as used
        await connection.execute(
          'UPDATE epins SET status = ?, used_by = ?, used_at = NOW() WHERE id = ?',
          ['used', userId, epin.id]
        );

        // Create pending payments with proper recipient assignment
        const payments = [
          { 
            type: 'direct', 
            amount: directAmount, 
            recipient_id: referrerId, // Direct payment goes to referrer
            recipient_upi: referrerUpiId,
            recipient_name: referrerId ? 'Your Direct Referrer' : 'Company Default'
          },
          { 
            type: 'upline', 
            amount: uplineAmount, 
            recipient_id: referrerReferrerId, // Upline payment goes to referrer's referrer
            recipient_upi: referrerReferrerUpiId,
            recipient_name: referrerReferrerId ? 'Your Upline Referrer' : 'Company Default'
          },
        ];

        for (const payment of payments) {
          await connection.execute(
            'INSERT INTO pending_payments (user_id, payment_type, amount, recipient_id) VALUES (?, ?, ?, ?)',
            [userId, payment.type, payment.amount, payment.recipient_id]
          );
        }
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          username,
          description: `Welcome to Horizon World! You need to complete 3 payments: Direct (₹${directAmount}), Upline (₹${uplineAmount}), and Company (₹${companyAmount}). Company UPI: ${companyUpiId}`
        }
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Registration failed'
      });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username and password are required'
        });
      }

      // Find user by username or email
      const users = await db.query(`
        SELECT u.*, up.username 
        FROM users u 
        JOIN user_profiles up ON u.id = up.user_id 
        WHERE up.username = ? OR u.email = ?
      `, [username, username]);

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const user = users[0];

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          user_id: user.id, 
          role: user.role,
          username: user.username 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          username: user.username,
          role: user.role
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed'
      });
    }
  }

  // Admin login
  async adminLogin(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username and password are required'
        });
      }

      // Check for admin credentials
      if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        // Get or create admin user
        let adminUsers = await db.query('SELECT * FROM users WHERE role = "admin" LIMIT 1');
        
        let adminUser;
        if (adminUsers.length === 0) {
          // Create admin user if doesn't exist
          const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
          const [result] = await db.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Admin', process.env.ADMIN_EMAIL, hashedPassword, 'admin']
          );
          
          // Create admin profile
          await db.query(
            'INSERT INTO user_profiles (user_id, username) VALUES (?, ?)',
            [result.insertId, 'admin']
          );
          
          adminUser = {
            id: result.insertId,
            name: 'Admin',
            email: process.env.ADMIN_EMAIL,
            role: 'admin'
          };
        } else {
          adminUser = adminUsers[0];
        }

        // Generate JWT token
        const token = jwt.sign(
          { 
            user_id: adminUser.id, 
            role: adminUser.role,
            username: 'admin'
          },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
          success: true,
          message: 'Admin login successful',
          token,
          user: {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            username: 'admin',
            role: adminUser.role
          }
        });

      } else {
        res.status(401).json({
          success: false,
          message: 'Invalid admin credentials'
        });
      }

    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({
        success: false,
        message: 'Admin login failed'
      });
    }
  }

  // Get current user
  async getCurrentUser(req, res) {
    try {
      const users = await db.query(`
        SELECT u.*, up.username 
        FROM users u 
        JOIN user_profiles up ON u.id = up.user_id 
        WHERE u.id = ?
      `, [req.user.id]);

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const user = users[0];
      delete user.password;

      res.json({
        success: true,
        user
      });

    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user data'
      });
    }
  }


}

module.exports = new AuthController(); 