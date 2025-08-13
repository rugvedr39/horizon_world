const db = require('../config/database');

class EpinController {

  // Generate E-PINs (Admin only)
  async generateEpins(req, res) {
    try {
      const { quantity, allocated_to, expires_days, notes } = req.body;

      if (!quantity || quantity < 1 || quantity > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be between 1 and 1000'
        });
      }

      // Calculate expiry date if provided
      let expiresAt = null;
      if (expires_days && expires_days > 0) {
        expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + expires_days);
      }

      const generatedEpins = [];

      await db.transaction(async (connection) => {
        for (let i = 0; i < quantity; i++) {
          // Generate unique E-PIN code (EP + 8 random digits)
          let epinCode;
          let isUnique = false;
          
          while (!isUnique) {
            const randomNum = Math.floor(Math.random() * 90000000) + 10000000;
            epinCode = `EP${randomNum}`;
            
            // Check if code already exists
            const existingEpin = await connection.execute(
              'SELECT id FROM epins WHERE epin_code = ?',
              [epinCode]
            );
            
            if (existingEpin[0].length === 0) {
              isUnique = true;
            }
          }

          // Insert E-PIN
          const [epinResult] = await connection.execute(
            'INSERT INTO epins (epin_code, generated_by, allocated_to, expires_at) VALUES (?, ?, ?, ?)',
            [epinCode, req.user.id, allocated_to || null, expiresAt]
          );

          // Record transfer history
          await connection.execute(
            'INSERT INTO epin_transfers (epin_id, from_user_id, to_user_id, transfer_type, notes) VALUES (?, ?, ?, ?, ?)',
            [epinResult.insertId, null, allocated_to || req.user.id, allocated_to ? 'allocation' : 'generation', notes || null]
          );

          generatedEpins.push({
            id: epinResult.insertId,
            epin_code: epinCode,
            expires_at: expiresAt
          });
        }
      });

      res.status(201).json({
        success: true,
        message: `${quantity} E-PINs generated successfully`,
        data: {
          generated_count: quantity,
          allocated_to: allocated_to,
          expires_at: expiresAt,
          epins: generatedEpins
        }
      });

    } catch (error) {
      console.error('Generate E-PINs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate E-PINs'
      });
    }
  }

  // Transfer E-PINs in bulk
  async transferEpins(req, res) {
    try {
      const { epin_codes, to_user_id, notes } = req.body;

      if (!epin_codes || !Array.isArray(epin_codes) || epin_codes.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'E-PIN codes array is required'
        });
      }

      if (!to_user_id) {
        return res.status(400).json({
          success: false,
          message: 'Target user ID is required'
        });
      }

      // Check if target user exists
      const targetUser = await db.query('SELECT id, name FROM users WHERE id = ? AND role = "user"', [to_user_id]);
      if (targetUser.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Target user not found'
        });
      }

      const transferredEpins = [];
      const failedEpins = [];

      await db.transaction(async (connection) => {
        for (const epinCode of epin_codes) {
          try {
            // Check if E-PIN exists and is available for transfer
            const epinCheck = await connection.execute(`
              SELECT id, epin_code, status, allocated_to, used_by, expires_at
              FROM epins 
              WHERE epin_code = ? AND status = 'unused' AND (expires_at IS NULL OR expires_at > NOW())
            `, [epinCode]);

            if (epinCheck[0].length === 0) {
              failedEpins.push({
                epin_code: epinCode,
                reason: 'E-PIN not found, already used, or expired'
              });
              continue;
            }

            const epin = epinCheck[0][0];

            // Check if user owns this E-PIN or is admin
            if (req.user.role !== 'admin' && epin.allocated_to !== req.user.id) {
              failedEpins.push({
                epin_code: epinCode,
                reason: 'You do not own this E-PIN'
              });
              continue;
            }

            // Transfer E-PIN
            await connection.execute(
              'UPDATE epins SET allocated_to = ?, updated_at = NOW() WHERE id = ?',
              [to_user_id, epin.id]
            );

            // Record transfer history
            await connection.execute(
              'INSERT INTO epin_transfers (epin_id, from_user_id, to_user_id, transfer_type, notes) VALUES (?, ?, ?, ?, ?)',
              [epin.id, req.user.id, to_user_id, 'bulk_transfer', notes || null]
            );

            transferredEpins.push({
              epin_code: epinCode,
              epin_id: epin.id
            });

          } catch (error) {
            failedEpins.push({
              epin_code: epinCode,
              reason: 'Transfer failed'
            });
          }
        }
      });

      res.json({
        success: true,
        message: `Transfer completed. ${transferredEpins.length} E-PINs transferred successfully`,
        data: {
          transferred_count: transferredEpins.length,
          failed_count: failedEpins.length,
          target_user: targetUser[0].name,
          transferred_epins: transferredEpins,
          failed_epins: failedEpins
        }
      });

    } catch (error) {
      console.error('Transfer E-PINs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to transfer E-PINs'
      });
    }
  }

  // Validate E-PIN for registration
  async validateEpin(req, res) {
    try {
      const { epin_code } = req.body;

      if (!epin_code) {
        return res.status(400).json({
          success: false,
          message: 'E-PIN code is required'
        });
      }

      // Check E-PIN validity
      const epins = await db.query(`
        SELECT id, epin_code, status, allocated_to, used_by, expires_at, created_at
        FROM epins 
        WHERE epin_code = ?
      `, [epin_code]);

      if (epins.length === 0) {
        return res.status(404).json({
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

      res.json({
        success: true,
        message: 'E-PIN is valid',
        data: {
          epin_code: epin.epin_code,
          status: epin.status,
          expires_at: epin.expires_at,
          created_at: epin.created_at
        }
      });

    } catch (error) {
      console.error('Validate E-PIN error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to validate E-PIN'
      });
    }
  }

  // Get user's E-PINs
  async getUserEpins(req, res) {
    try {
      const userId = req.params.userId || req.user.id;

      // Check permissions
      if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const epins = await db.query(`
        SELECT e.id, e.epin_code, e.status, e.used_by, e.used_at, e.expires_at, e.created_at,
               u.name as used_by_name
        FROM epins e
        LEFT JOIN users u ON e.used_by = u.id
        WHERE e.allocated_to = ?
        ORDER BY e.created_at DESC
      `, [userId]);

      res.json({
        success: true,
        data: {
          total_epins: epins.length,
          unused_epins: epins.filter(e => e.status === 'unused').length,
          used_epins: epins.filter(e => e.status === 'used').length,
          epins: epins
        }
      });

    } catch (error) {
      console.error('Get user E-PINs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get E-PINs'
      });
    }
  }

  // Get E-PIN usage and transfer history (Admin only)
  async getEpinHistory(req, res) {
    try {
      const { epin_code } = req.params;

      if (!epin_code) {
        return res.status(400).json({
          success: false,
          message: 'E-PIN code is required'
        });
      }

      // Get E-PIN details
      const epins = await db.query(`
        SELECT e.*, 
               g.name as generated_by_name,
               a.name as allocated_to_name,
               u.name as used_by_name
        FROM epins e
        LEFT JOIN users g ON e.generated_by = g.id
        LEFT JOIN users a ON e.allocated_to = a.id
        LEFT JOIN users u ON e.used_by = u.id
        WHERE e.epin_code = ?
      `, [epin_code]);

      if (epins.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'E-PIN not found'
        });
      }

      // Get transfer history
      const transfers = await db.query(`
        SELECT et.*, 
               f.name as from_user_name,
               t.name as to_user_name
        FROM epin_transfers et
        LEFT JOIN users f ON et.from_user_id = f.id
        LEFT JOIN users t ON et.to_user_id = t.id
        WHERE et.epin_id = ?
        ORDER BY et.created_at ASC
      `, [epins[0].id]);

      res.json({
        success: true,
        data: {
          epin_details: epins[0],
          transfer_history: transfers
        }
      });

    } catch (error) {
      console.error('Get E-PIN history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get E-PIN history'
      });
    }
  }

  // Get all E-PINs overview (Admin only)
  async getAllEpins(req, res) {
    try {
      // Ensure page and limit are valid integers
      const pageNum = parseInt(req.query.page) || 1;
      const limitNum = parseInt(req.query.limit) || 50;
      const { status } = req.query;
      
      // Calculate offset
      const offset = (pageNum - 1) * limitNum;

      // First, check if epins table exists and has data
      try {
        const tableCheck = await db.query('SELECT COUNT(*) as count FROM epins LIMIT 1');
        console.log('E-PINs table accessible, total records:', tableCheck[0].count);
      } catch (tableError) {
        console.error('E-PINs table error:', tableError.message);
        return res.status(500).json({
          success: false,
          message: 'E-PINs table not accessible. Please run database migration.'
        });
      }

      // Build query step by step to avoid parameter issues
      let baseQuery, countQuery, queryParams = [];

      if (status) {
        baseQuery = `
          SELECT e.id, e.epin_code, e.status, e.created_at, e.used_at, e.expires_at,
                 g.name as generated_by_name,
                 a.name as allocated_to_name,
                 u.name as used_by_name
          FROM epins e
          LEFT JOIN users g ON e.generated_by = g.id
          LEFT JOIN users a ON e.allocated_to = a.id
          LEFT JOIN users u ON e.used_by = u.id
          WHERE e.status = ?
          ORDER BY e.created_at DESC
          LIMIT ${limitNum} OFFSET ${offset}
        `;
        countQuery = 'SELECT COUNT(*) as total FROM epins e WHERE e.status = ?';
        queryParams = [status];
      } else {
        baseQuery = `
          SELECT e.id, e.epin_code, e.status, e.created_at, e.used_at, e.expires_at,
                 g.name as generated_by_name,
                 a.name as allocated_to_name,
                 u.name as used_by_name
          FROM epins e
          LEFT JOIN users g ON e.generated_by = g.id
          LEFT JOIN users a ON e.allocated_to = a.id
          LEFT JOIN users u ON e.used_by = u.id
          ORDER BY e.created_at DESC
          LIMIT ${limitNum} OFFSET ${offset}
        `;
        countQuery = 'SELECT COUNT(*) as total FROM epins e';
        queryParams = [];
      }
      
      console.log('Executing query:', baseQuery);
      console.log('With parameters:', queryParams);
      
      // Execute queries
      const epins = await db.query(baseQuery, queryParams);
      const countResult = await db.query(countQuery, queryParams);
      const totalCount = countResult[0].total;

      res.json({
        success: true,
        data: {
          total_count: totalCount,
          page: pageNum,
          limit: limitNum,
          total_pages: Math.ceil(totalCount / limitNum),
          epins: epins
        }
      });

    } catch (error) {
      console.error('Get all E-PINs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get E-PINs: ' + error.message
      });
    }
  }

}

module.exports = new EpinController();
