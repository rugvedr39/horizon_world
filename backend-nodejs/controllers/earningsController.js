const db = require('../config/database');

class EarningsController {
  
  // Test endpoint to verify API is working
  async testEarnings(req, res) {
    try {
      res.json({
        success: true,
        message: 'Earnings API is working!',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Test earnings error:', error);
      res.status(500).json({
        success: false,
        message: 'Test failed'
      });
    }
  }
  
  // Calculate total earnings for a user from paid payments
  async calculateUserEarnings(userId) {
    try {
      const result = await db.query(`
        SELECT COALESCE(SUM(amount), 0) as total_earnings 
        FROM pending_payments 
        WHERE recipient_id = ? AND status = 'approved'
      `, [userId]);
      
      return result[0].total_earnings;
    } catch (error) {
      console.error('Calculate user earnings error:', error);
      throw error;
    }
  }

  // Get current cycle info for a user
  async getCurrentCycle(userId) {
    try {
      const cycles = await db.query(`
        SELECT * FROM user_earnings_cycles 
        WHERE user_id = ? AND cycle_completed = FALSE 
        ORDER BY cycle_number DESC 
        LIMIT 1
      `, [userId]);

      if (cycles.length === 0) {
        // First cycle - create initial cycle
        await db.query(`
          INSERT INTO user_earnings_cycles (user_id, cycle_number, phase, earnings_in_cycle) 
          VALUES (?, 1, 'upline3', 0.00)
        `, [userId]);
        
        return {
          cycle_number: 1,
          phase: 'upline3',
          earnings_in_cycle: 0.00,
          cycle_completed: false
        };
      }

      return cycles[0];
    } catch (error) {
      console.error('Get current cycle error:', error);
      throw error;
    }
  }

  // Determine next phase based on cycle number
  getPhaseForCycle(cycleNumber) {
    if (cycleNumber === 1) return 'upline3';        // Cycle 1: upline 3
    if (cycleNumber >= 2 && cycleNumber <= 11) return 'upline4';  // Cycles 2-11: upline 4
    if (cycleNumber >= 12 && cycleNumber <= 48) return 'upline5'; // Cycles 12-48: upline 5
    return null; // No more cycles
  }

  // Process earnings when payment status changes to 'approved'
  async processEarnings(recipientUserId, amount) {
    try {
      await db.transaction(async (connection) => {
        // Get current cycle
        const currentCycle = await this.getCurrentCycle(recipientUserId);
        
        // Add earnings to current cycle
        const newEarnings = parseFloat(currentCycle.earnings_in_cycle) + parseFloat(amount);
        
        await connection.execute(`
          UPDATE user_earnings_cycles 
          SET earnings_in_cycle = ?, updated_at = NOW() 
          WHERE user_id = ? AND cycle_number = ?
        `, [newEarnings, recipientUserId, currentCycle.cycle_number]);

        // Check if user has earned 1500 or more
        if (newEarnings >= 1500) {
          // Complete current cycle
          await connection.execute(`
            UPDATE user_earnings_cycles 
            SET cycle_completed = TRUE, updated_at = NOW() 
            WHERE user_id = ? AND cycle_number = ?
          `, [recipientUserId, currentCycle.cycle_number]);

          // Create level plan payout
          await this.createLevelPlanPayout(connection, recipientUserId, currentCycle.cycle_number, currentCycle.phase);

          // Create next cycle if within limit (up to 48 cycles)
          const nextCycleNumber = currentCycle.cycle_number + 1;
          if (nextCycleNumber <= 48) {
            const nextPhase = this.getPhaseForCycle(nextCycleNumber);
            if (nextPhase) {
              await connection.execute(`
                INSERT INTO user_earnings_cycles (user_id, cycle_number, phase, earnings_in_cycle) 
                VALUES (?, ?, ?, 0.00)
              `, [recipientUserId, nextCycleNumber, nextPhase]);
            }
          }
        }
      });

      console.log(`Processed earnings: User ${recipientUserId} earned ₹${amount}`);
    } catch (error) {
      console.error('Process earnings error:', error);
      throw error;
    }
  }

  // Create level plan payout (1500 to upline + 300 to company)
  async createLevelPlanPayout(connection, earnerUserId, cycleNumber, phase) {
    try {
      // Determine which upline level to pay based on phase
      let uplineLevel;
      if (phase === 'upline3') uplineLevel = 3;
      else if (phase === 'upline4') uplineLevel = 4;
      else if (phase === 'upline5') uplineLevel = 5;

      // Get upline user at the specified level
      const uplineQuery = await connection.execute(`
        SELECT upline_id FROM user_network 
        WHERE user_id = ? AND level = ?
      `, [earnerUserId, uplineLevel]);

      let uplineUserId = null;
      if (uplineQuery[0].length > 0) {
        uplineUserId = uplineQuery[0][0].upline_id;
      }

      // If no upline found, both payments go to company
      if (!uplineUserId) {
        // Create single company payment (₹1500 + ₹300 = ₹1800)
        const [companyPaymentResult] = await connection.execute(`
          INSERT INTO pending_payments (user_id, payment_type, amount, recipient_id, status) 
          VALUES (?, 'level_plan_company', 1800.00, NULL, 'approved')
        `, [earnerUserId]);

        // Record in level_plan_payouts table
        await connection.execute(`
          INSERT INTO level_plan_payouts 
          (earner_user_id, recipient_user_id, cycle_number, phase, level_number, amount, payout_type, payment_id) 
          VALUES (?, NULL, ?, ?, ?, 1800.00, 'company_payment', ?)
        `, [earnerUserId, cycleNumber, phase, uplineLevel, companyPaymentResult.insertId]);

        console.log(`Level plan payout created (no upline): User ${earnerUserId}, Cycle ${cycleNumber}, Phase ${phase} - All ₹1800 to company`);
      } else {
        // Create upline payment (₹1500)
        const [uplinePaymentResult] = await connection.execute(`
          INSERT INTO pending_payments (user_id, payment_type, amount, recipient_id, status) 
          VALUES (?, 'level_plan_upline', 1500.00, ?, 'pending')
        `, [earnerUserId, uplineUserId]);

        // Create company payment (₹300)
        const [companyPaymentResult] = await connection.execute(`
          INSERT INTO pending_payments (user_id, payment_type, amount, recipient_id, status) 
          VALUES (?, 'level_plan_company', 300.00, NULL, 'pending')
        `, [earnerUserId]);

        // Record in level_plan_payouts table
        await connection.execute(`
          INSERT INTO level_plan_payouts 
          (earner_user_id, recipient_user_id, cycle_number, phase, level_number, amount, payout_type, payment_id) 
          VALUES (?, ?, ?, ?, ?, 1500.00, 'upline_payment', ?)
        `, [earnerUserId, uplineUserId, cycleNumber, phase, uplineLevel, uplinePaymentResult.insertId]);

        await connection.execute(`
          INSERT INTO level_plan_payouts 
          (earner_user_id, recipient_user_id, cycle_number, phase, level_number, amount, payout_type, payment_id) 
          VALUES (?, NULL, ?, ?, 0, 300.00, 'company_payment', ?)
        `, [earnerUserId, cycleNumber, phase, companyPaymentResult.insertId]);

        console.log(`Level plan payout created: User ${earnerUserId}, Cycle ${cycleNumber}, Phase ${phase}`);
        
        // Trigger earnings processing for upline user
        await this.processEarnings(uplineUserId, 1500.00);
      }

    } catch (error) {
      console.error('Create level plan payout error:', error);
      throw error;
    }
  }

  // Get earnings overview for frontend
  async getEarningsOverview(req, res) {
    try {
      const userId = req.user.id;
      console.log('Getting earnings overview for user:', userId);

      // Get total earnings (approved payments)
      console.log('Querying total earnings...');
      const totalEarningsResult = await db.query(`
        SELECT COALESCE(SUM(amount), 0) as total_earnings 
        FROM pending_payments 
        WHERE recipient_id = ? AND status = 'approved'
      `, [userId]);
      
      console.log('Total earnings result:', totalEarningsResult);
      const totalEarnings = totalEarningsResult[0]?.total_earnings || 0;
      console.log('Total earnings:', totalEarnings);

      // Get this month earnings
      console.log('Querying this month earnings...');
      const thisMonthResult = await db.query(`
        SELECT COALESCE(SUM(amount), 0) as this_month 
        FROM pending_payments 
        WHERE recipient_id = ? AND status = 'approved' 
        AND MONTH(created_at) = MONTH(CURRENT_DATE()) 
        AND YEAR(created_at) = YEAR(CURRENT_DATE())
      `, [userId]);
      
      console.log('This month result:', thisMonthResult);
      const thisMonth = thisMonthResult[0]?.this_month || 0;
      console.log('This month:', thisMonth);

      // Get pending earnings
      console.log('Querying pending earnings...');
      const pendingResult = await db.query(`
        SELECT COALESCE(SUM(amount), 0) as pending 
        FROM pending_payments 
        WHERE recipient_id = ? AND status = 'pending'
      `, [userId]);
      
      console.log('Pending result:', pendingResult);
      const pending = pendingResult[0]?.pending || 0;
      console.log('Pending:', pending);

      // Get withdrawn earnings (paid payments)
      console.log('Querying withdrawn earnings...');
      const withdrawnResult = await db.query(`
        SELECT COALESCE(SUM(amount), 0) as withdrawn 
        FROM pending_payments 
        WHERE recipient_id = ? AND status = 'paid'
      `, [userId]);
      
      console.log('Withdrawn result:', withdrawnResult);
      const withdrawn = withdrawnResult[0]?.withdrawn || 0;
      console.log('Withdrawn:', withdrawn);

      const response = {
        success: true,
        data: {
          totalEarnings,
          thisMonth,
          pending,
          withdrawn
        }
      };

      console.log('Sending response:', response);
      res.json(response);

    } catch (error) {
      console.error('Get earnings overview error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get earnings overview',
        error: error.message
      });
    }
  }

  // Get level progress for frontend
  async getLevelProgress(req, res) {
    try {
      const userId = req.user.id;
      console.log('Getting level progress for user:', userId);

      // Get user's network levels and progress with actual earnings
      console.log('Querying level progress...');
      const levelsResult = await db.query(`
        SELECT 
          level_numbers.level as level,
          COALESCE(COUNT(un.id), 0) as achieved,
          CASE 
            WHEN level_numbers.level = 1 THEN 3
            WHEN level_numbers.level = 2 THEN 9
            WHEN level_numbers.level = 3 THEN 27
            WHEN level_numbers.level = 4 THEN 81
            WHEN level_numbers.level = 5 THEN 243
            ELSE 0
          END as required,
          COALESCE(level_earnings.earnings, 0) as earnings,
          CASE 
            WHEN COALESCE(COUNT(un.id), 0) >= CASE 
              WHEN level_numbers.level = 1 THEN 3
              WHEN level_numbers.level = 2 THEN 9
              WHEN level_numbers.level = 3 THEN 27
              WHEN level_numbers.level = 4 THEN 81
              WHEN level_numbers.level = 5 THEN 243
              ELSE 0
            END THEN 'Completed'
            WHEN COALESCE(COUNT(un.id), 0) > 0 THEN 'In Progress'
            ELSE 'Pending'
          END as status,
          ROUND((COALESCE(COUNT(un.id), 0) / CASE 
            WHEN level_numbers.level = 1 THEN 3
            WHEN level_numbers.level = 2 THEN 9
            WHEN level_numbers.level = 3 THEN 27
            WHEN level_numbers.level = 4 THEN 81
            WHEN level_numbers.level = 5 THEN 243
            ELSE 1
          END) * 100, 1) as progress
        FROM (
          SELECT 1 as level UNION ALL
          SELECT 2 UNION ALL
          SELECT 3 UNION ALL
          SELECT 4 UNION ALL
          SELECT 5
        ) level_numbers
        LEFT JOIN user_network un ON un.upline_id = ? AND un.level = level_numbers.level
        LEFT JOIN (
          SELECT 
            CASE 
              WHEN payment_type = 'direct' AND amount = 200 THEN 1
              WHEN payment_type = 'upline' AND amount = 300 THEN 2
              WHEN payment_type = 'level_plan_upline' AND amount = 1500 THEN 3
              WHEN payment_type = 'level4_bonus' AND amount = 2500 THEN 4
              WHEN payment_type = 'level5_bonus' AND amount = 5000 THEN 5
              ELSE 0
            END as level,
            SUM(amount) as earnings
          FROM pending_payments 
          WHERE recipient_id = ? AND status = 'approved'
          GROUP BY 
            CASE 
              WHEN payment_type = 'direct' AND amount = 200 THEN 1
              WHEN payment_type = 'upline' AND amount = 300 THEN 2
              WHEN payment_type = 'level_plan_upline' AND amount = 1500 THEN 3
              WHEN payment_type = 'level4_bonus' AND amount = 2500 THEN 4
              WHEN payment_type = 'level5_bonus' AND amount = 5000 THEN 5
              ELSE 0
            END
        ) level_earnings ON level_earnings.level = level_numbers.level
        GROUP BY level_numbers.level
        ORDER BY level_numbers.level
      `, [userId, userId]);

      console.log('Level progress result:', levelsResult);

      res.json({
        success: true,
        data: levelsResult
      });

    } catch (error) {
      console.error('Get level progress error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get level progress',
        error: error.message
      });
    }
  }

  // Get transactions for a specific level with pagination and filtering (for big data levels)
  async getLevelTransactionsPaginated(req, res) {
    try {
      const userId = req.user.id;
      const level = parseInt(req.params.level);
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const status = req.query.status || 'all';
      const cycle = req.query.cycle || 'all';
      const search = req.query.search || '';
      
      if (!level || level < 1 || level > 5) {
        return res.status(400).json({
          success: false,
          message: 'Invalid level. Must be between 1 and 5.'
        });
      }

      console.log(`Getting level ${level} transactions (paginated) for user:`, userId, 'page:', page, 'limit:', limit);

      // Build the base query based on level
      let baseQuery, countQuery, levelDescription;
      const queryParams = [userId];
      
      switch (level) {
        case 1:
          baseQuery = `
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Direct Referral Bonus (Level 1)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone,
              DATE_FORMAT(pp.created_at, '%Y-%m') as payment_cycle
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'direct' 
            AND pp.amount = 200
          `;
          countQuery = `
            SELECT COUNT(*) as total
            FROM pending_payments pp
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'direct' 
            AND pp.amount = 200
          `;
          levelDescription = 'Level 1 - Direct Referral Bonus (₹200)';
          break;
          
        case 2:
          baseQuery = `
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Upline Bonus (Level 2)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone,
              DATE_FORMAT(pp.created_at, '%Y-%m') as payment_cycle
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'upline' 
            AND pp.amount = 300
          `;
          countQuery = `
            SELECT COUNT(*) as total
            FROM pending_payments pp
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'upline' 
            AND pp.amount = 300
          `;
          levelDescription = 'Level 2 - Upline Bonus (₹300)';
          break;
          
        case 3:
          baseQuery = `
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Level Plan Upline Payment (Level 3)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone,
              DATE_FORMAT(pp.created_at, '%Y-%m') as payment_cycle
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level_plan_upline' 
            AND pp.amount = 1500
          `;
          countQuery = `
            SELECT COUNT(*) as total
            FROM pending_payments pp
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level_plan_upline' 
            AND pp.amount = 1500
          `;
          levelDescription = 'Level 3 - Level Plan Upline Payment (₹1500)';
          break;
          
        case 4:
          baseQuery = `
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Level 4 Bonus Payment' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone,
              DATE_FORMAT(pp.created_at, '%Y-%m') as payment_cycle
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level4_bonus' 
            AND pp.amount = 2500
          `;
          countQuery = `
            SELECT COUNT(*) as total
            FROM pending_payments pp
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level4_bonus' 
            AND pp.amount = 2500
          `;
          levelDescription = 'Level 4 - Bonus Payment (₹2500)';
          break;
          
        case 5:
          baseQuery = `
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Level 5 Bonus Payment' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone,
              DATE_FORMAT(pp.created_at, '%Y-%m') as payment_cycle
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level5_bonus' 
            AND pp.amount = 5000
          `;
          countQuery = `
            SELECT COUNT(*) as total
            FROM pending_payments pp
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level5_bonus' 
            AND pp.amount = 5000
          `;
          levelDescription = 'Level 5 - Bonus Payment (₹5000)';
          break;
      }

      // Add status filter
      if (status !== 'all') {
        baseQuery += ` AND pp.status = ?`;
        countQuery += ` AND pp.status = ?`;
        queryParams.push(status);
      }

      // Add cycle filter
      if (cycle !== 'all') {
        baseQuery += ` AND DATE_FORMAT(pp.created_at, '%Y-%m') = ?`;
        countQuery += ` AND DATE_FORMAT(pp.created_at, '%Y-%m') = ?`;
        queryParams.push(cycle);
      }

      // Add search filter
      if (search) {
        baseQuery += ` AND (u.name LIKE ? OR up.username LIKE ? OR up.phone LIKE ?)`;
        countQuery += ` AND (u.name LIKE ? OR up.username LIKE ? OR up.phone LIKE ?)`;
        const searchPattern = `%${search}%`;
        queryParams.push(searchPattern, searchPattern, searchPattern);
      }

      // Add pagination
      const offset = (page - 1) * limit;
      baseQuery += ` ORDER BY pp.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

      // Get total count
      const [countResult] = await db.query(countQuery, queryParams);
      const total = countResult.total;

      // Get transactions
      const levelTransactions = await db.query(baseQuery, queryParams);

      console.log(`Level ${level} transactions result:`, levelTransactions);
      console.log(`Sample transaction amounts:`, levelTransactions.slice(0, 3).map(tx => ({ id: tx.id, amount: tx.amount, type: typeof tx.amount })));

      // Get available cycles for this level
      const cyclesQuery = `
        SELECT DISTINCT DATE_FORMAT(created_at, '%Y-%m') as cycle
        FROM pending_payments 
        WHERE recipient_id = ? 
        AND payment_type = ? 
        AND amount = ?
        ORDER BY cycle DESC
      `;
      
      let cycles = [];
      switch (level) {
        case 1: cycles = await db.query(cyclesQuery, [userId, 'direct', 200]); break;
        case 2: cycles = await db.query(cyclesQuery, [userId, 'upline', 300]); break;
        case 3: cycles = await db.query(cyclesQuery, [userId, 'level_plan_upline', 1500]); break;
        case 4: cycles = await db.query(cyclesQuery, [userId, 'level4_bonus', 2500]); break;
        case 5: cycles = await db.query(cyclesQuery, [userId, 'level5_bonus', 5000]); break;
      }

      // Get status breakdown
      const statusQuery = `
        SELECT status, COUNT(*) as count
        FROM pending_payments 
        WHERE recipient_id = ? 
        AND payment_type = ? 
        AND amount = ?
        GROUP BY status
      `;
      
      let statusBreakdown = [];
      switch (level) {
        case 1: statusBreakdown = await db.query(statusQuery, [userId, 'direct', 200]); break;
        case 2: statusBreakdown = await db.query(statusQuery, [userId, 'upline', 300]); break;
        case 3: statusBreakdown = await db.query(statusQuery, [userId, 'level_plan_upline', 1500]); break;
        case 4: statusBreakdown = await db.query(statusQuery, [userId, 'level4_bonus', 2500]); break;
        case 5: statusBreakdown = await db.query(statusQuery, [userId, 'level5_bonus', 5000]); break;
      }

      console.log(`Level ${level} transactions count:`, levelTransactions.length, 'Total:', total);

      res.json({
        success: true,
        data: {
          level,
          levelDescription,
          transactions: levelTransactions,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
          },
          filters: {
            availableCycles: cycles.map(c => c.cycle),
            statusBreakdown,
            currentStatus: status,
            currentCycle: cycle,
            search: search
          }
        }
      });

    } catch (error) {
      console.error(`Get level ${req.params.level} transactions (paginated) error:`, error);
      res.status(500).json({
        success: false,
        message: `Failed to get level ${req.params.level} transactions`,
        error: error.message
      });
    }
  }

  // Get transactions for a specific level
  async getLevelTransactions(req, res) {
    try {
      const userId = req.user.id;
      const level = parseInt(req.params.level);
      
      if (!level || level < 1 || level > 5) {
        return res.status(400).json({
          success: false,
          message: 'Invalid level. Must be between 1 and 5.'
        });
      }

      console.log(`Getting level ${level} transactions for user:`, userId);

      // Get transactions for the specific level
      let levelTransactions;
      let levelDescription;
      
      switch (level) {
        case 1:
          levelTransactions = await db.query(`
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Direct Referral Bonus (Level 1)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'direct' 
            AND pp.amount = 200
            ORDER BY pp.created_at DESC
          `, [userId]);
          levelDescription = 'Level 1 - Direct Referral Bonus (₹200)';
          break;
          
        case 2:
          levelTransactions = await db.query(`
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Upline Bonus (Level 2)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'upline' 
            AND pp.amount = 300
            ORDER BY pp.created_at DESC
          `, [userId]);
          levelDescription = 'Level 2 - Upline Bonus (₹300)';
          break;
          
        case 3:
          levelTransactions = await db.query(`
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Level Plan Upline Payment (Level 3)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level_plan_upline' 
            AND pp.amount = 1500
            ORDER BY pp.created_at DESC
          `, [userId]);
          levelDescription = 'Level 3 - Level Plan Upline Payment (₹1500)';
          break;
          
        case 4:
          levelTransactions = await db.query(`
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Level Plan Upline Payment (Level 4)' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level4_bonus' 
            AND pp.amount = 2500
            ORDER BY pp.created_at DESC
          `, [userId]);
          levelDescription = 'Level 4 - Bonus Payment (₹2500)';
          break;
          
        case 5:
          levelTransactions = await db.query(`
            SELECT 
              pp.id,
              pp.payment_type as type,
              CAST(pp.amount AS DECIMAL(10,2)) as amount,
              'Level 5 Bonus Payment' as description,
              pp.created_at as date,
              pp.status,
              u.name as from_user_name,
              up.username as from_username,
              up.phone as from_phone
            FROM pending_payments pp
            LEFT JOIN users u ON u.id = pp.user_id
            LEFT JOIN user_profiles up ON up.user_id = pp.user_id
            WHERE pp.recipient_id = ? 
            AND pp.payment_type = 'level5_bonus' 
            AND pp.amount = 5000
            ORDER BY pp.created_at DESC
          `, [userId]);
          levelDescription = 'Level 5 - Bonus Payment (₹5000)';
          break;
      }

      console.log(`Level ${level} transactions count:`, levelTransactions.length);

      res.json({
        success: true,
        data: {
          level,
          levelDescription,
          transactions: levelTransactions,
          total: levelTransactions.length
        }
      });

    } catch (error) {
      console.error(`Get level ${req.params.level} transactions error:`, error);
      res.status(500).json({
        success: false,
        message: `Failed to get level ${req.params.level} transactions`,
        error: error.message
      });
    }
  }

  // Get transaction history for frontend
  async getTransactionHistory(req, res) {
    try {
      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const offset = (page - 1) * limit;

      console.log('Getting transaction history for user:', userId, 'page:', page, 'limit:', limit);

      // Get total count
      console.log('Querying total count...');
      const countResult = await db.query(`
        SELECT COUNT(*) as total 
        FROM pending_payments 
        WHERE recipient_id = ?
      `, [userId]);
      
      const total = countResult[0]?.total || 0;
      console.log('Total transactions:', total);

      // Get transactions with pagination
      console.log('Querying transactions...');
      const transactionsResult = await db.query(`
        SELECT 
          id,
          payment_type as type,
          amount,
          CASE 
            WHEN payment_type = 'direct' AND amount = 200 THEN 'Direct Referral Bonus (Level 1)'
            WHEN payment_type = 'upline' AND amount = 300 THEN 'Upline Bonus (Level 2)'
            WHEN payment_type = 'level_plan_upline' AND amount = 1500 THEN 'Level Plan Upline Payment (Level 3)'
            WHEN payment_type = 'level4_bonus' AND amount = 2500 THEN 'Level 4 Bonus Payment'
            WHEN payment_type = 'level5_bonus' AND amount = 5000 THEN 'Level 5 Bonus Payment'
            WHEN payment_type = 'level_plan_company' THEN 'Level Plan Company Payment'
            WHEN payment_type = 'company' THEN 'Company Payment'
            ELSE CONCAT(payment_type, ' Payment')
          END as description,
          created_at as date,
          status,
          created_at
        FROM pending_payments 
        WHERE recipient_id = ?
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `, [userId]);

      console.log('Transactions result count:', transactionsResult.length);

      const response = {
        success: true,
        data: {
          transactions: transactionsResult,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
          }
        }
      };

      console.log('Sending transaction response');
      res.json(response);

    } catch (error) {
      console.error('Get transaction history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get transaction history',
        error: error.message
      });
    }
  }

  // Get user earnings summary
  async getUserEarningsSummary(req, res) {
    try {
      const userId = req.user.id;

      // Get total earnings
      const totalEarnings = await this.calculateUserEarnings(userId);

      // Get current cycle
      const currentCycle = await this.getCurrentCycle(userId);

      // Get completed cycles
      const completedCycles = await db.query(`
        SELECT * FROM user_earnings_cycles 
        WHERE user_id = ? AND cycle_completed = TRUE 
        ORDER BY cycle_number
      `, [userId]);

      // Get level plan payouts received
      const levelPayouts = await db.query(`
        SELECT * FROM level_plan_payouts 
        WHERE recipient_user_id = ? 
        ORDER BY created_at DESC
      `, [userId]);

      res.json({
        success: true,
        data: {
          total_earnings: totalEarnings,
          current_cycle: currentCycle,
          completed_cycles: completedCycles,
          level_payouts_received: levelPayouts
        }
      });

    } catch (error) {
      console.error('Get user earnings summary error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get earnings summary'
      });
    }
  }
}

module.exports = new EarningsController();