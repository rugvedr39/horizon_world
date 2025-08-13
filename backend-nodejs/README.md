# Horizon World Helping Network Backend API

A complete Node.js/Express backend for the Horizon World Helping Network system with MySQL database.

## 🚀 Features

- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Helping Network Management**: Hierarchical user network with upline/downline tracking
- **Payment System**: Multi-level payment tracking with approval workflow
- **Admin Dashboard**: Complete admin panel with statistics and settings
- **Earnings Tracking**: Real-time earnings calculation and network analysis
- **Security**: Rate limiting, CORS, helmet security headers
- **Database**: MySQL with optimized queries and indexing

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone and navigate to the backend directory:**
   ```bash
   cd backend-nodejs
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   - Copy `config.env.example` to `config.env` (if exists)
   - Update database credentials in `config.env`

4. **Setup database:**
   ```bash
   node setup-database.js
   ```

5. **Start the server:**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 🗄️ Database Schema

### Tables:
- **users**: User accounts and authentication
- **user_profiles**: User profile information with unique usernames
- **user_network**: Helping network structure (upline/downline relationships)
- **pending_payments**: Payment tracking with approval workflow
- **admin_settings**: Configurable system settings

### Key Features:
- **Auto-generated usernames**: H-prefix with random numbers
- **Helping Network**: Hierarchical structure with level tracking
- **Payment Types**: Direct, Upline, and Company payments
- **Admin Settings**: Configurable payment amounts and company UPI

## 🔐 Authentication

### User Registration:
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "address": "123 Main St"
}
```

### User Login:
```json
POST /api/auth/login
{
  "username": "H12345678",
  "password": "password123"
}
```

### Admin Login:
```json
POST /api/auth/admin-login
{
  "username": "admin",
  "password": "admin"
}
```

## 💰 Payment System

### Payment Types:
1. **Direct Payment**: Payment to upline for direct referral
2. **Upline Payment**: Payment to upline for network building
3. **Company Payment**: Payment to company (requires admin approval)

### Payment Flow:
1. User registers → 3 pending payments created
2. User marks payment as "paid"
3. Admin approves/rejects company payments
4. Approved payments become earnings for recipients

## 📊 API Endpoints

### Authentication:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/admin-login` - Admin login
- `GET /api/auth/me` - Get current user (protected)

### Payments:
- `GET /api/payments/user-payments` - Get user payments (protected)
- `GET /api/payments/history` - Get payment history with filters (protected)
- `PUT /api/payments/:id/status` - Update payment status (protected)
- `GET /api/payments/company-for-approval` - Get payments for admin approval (admin)
- `PUT /api/payments/approve-company/:id` - Approve company payment (admin)
- `PUT /api/payments/reject-company/:id` - Reject company payment (admin)

### Admin:
- `GET /api/admin/settings` - Get admin settings (admin)
- `POST /api/admin/settings` - Update admin settings (admin)
- `GET /api/admin/company-upi` - Get company UPI ID (admin)
- `GET /api/admin/payment-amounts` - Get payment amounts (admin)
- `GET /api/admin/dashboard-stats` - Get dashboard statistics (admin)
- `GET /api/admin/users` - Get all users (admin)
- `GET /api/admin/network` - Get network structure (admin)

### Earnings:
- `GET /api/earnings/overview` - Get earnings overview (protected)
- `GET /api/earnings/levels` - Get level progress (protected)
- `GET /api/earnings/transactions` - Get transaction history (protected)
- `GET /api/earnings/network-tree` - Get network tree (protected)
- `GET /api/earnings/summary` - Get earnings summary (admin)

## 🔧 Configuration

### Environment Variables (`config.env`):
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=8600988002
DB_NAME=horizon_world
DB_PORT=3306

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# Server
PORT=8000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:4201

# Admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
ADMIN_EMAIL=admin@horizonworld.com

# Default Payment Amounts
DEFAULT_DIRECT_AMOUNT=200
DEFAULT_UPLINE_AMOUNT=300
DEFAULT_COMPANY_AMOUNT=99

# Default Company UPI
DEFAULT_COMPANY_UPI=company@horizonworld
```

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Configurable cross-origin requests
- **Helmet Security**: Security headers
- **Input Validation**: Request validation and sanitization
- **SQL Injection Protection**: Parameterized queries

## 📈 Performance Features

- **Connection Pooling**: MySQL connection pool for better performance
- **Database Indexing**: Optimized indexes for fast queries
- **Query Optimization**: Efficient SQL queries with JOINs
- **Pagination**: Large dataset handling with pagination
- **Caching**: Ready for Redis integration

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📝 Scripts

```bash
# Development
npm run dev

# Production
npm start

# Database setup
node setup-database.js

# Tests
npm test
```

## 🔄 Database Migrations

The database setup script (`setup-database.js`) handles:
- Database creation
- Table creation with proper relationships
- Default data insertion
- Index creation for performance

## 🚀 Deployment

1. **Set environment variables for production**
2. **Install PM2 for process management:**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "horizon-world-api"
   ```

3. **Setup reverse proxy (nginx) for SSL termination**

## 📞 Support

For issues and questions:
- Check the logs for detailed error messages
- Verify database connectivity
- Ensure all environment variables are set correctly

## 📄 License

MIT License - see LICENSE file for details 