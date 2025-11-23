# Live MART - Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for NextAuth (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for development)

Optional (for full functionality):
- Google OAuth credentials
- Facebook OAuth credentials
- Stripe payment keys
- Google Maps API key
- SMTP credentials for email

### 3. Set Up Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Seed with sample data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Sample Accounts (after seeding)

- **Retailer**: retailer@livemart.com / password123
- **Wholesaler**: wholesaler@livemart.com / password123

## Database Setup

### PostgreSQL Installation

1. Install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/)
2. Create a new database:
```sql
CREATE DATABASE livemart;
```
3. Update your `.env` file:
```
DATABASE_URL="postgresql://username:password@localhost:5432/livemart?schema=public"
```

### Alternative: Use a Cloud Database

You can use services like:
- [Supabase](https://supabase.com) (Free tier available)
- [Railway](https://railway.app) (Free tier available)
- [Neon](https://neon.tech) (Free tier available)

## Features Implemented

✅ Multi-role authentication (Customer, Retailer, Wholesaler)
✅ User registration and sign-in
✅ Social login (Google, Facebook) - requires OAuth setup
✅ Product browsing and search
✅ Advanced filtering (category, price, local products)
✅ Shopping cart
✅ Product detail pages
✅ Role-based dashboards
✅ Order management (basic structure)
✅ Responsive UI with modern design

## Next Steps for Full Implementation

1. **Order Management**: Complete checkout flow and order processing
2. **Payment Integration**: Integrate Stripe or Razorpay
3. **Google Maps**: Add location-based shop suggestions
4. **OTP Verification**: Implement SMS/Email OTP for registration
5. **Real-time Updates**: Add WebSocket support for live order tracking
6. **Feedback System**: Complete product review and rating system
7. **Inventory Management**: Add product CRUD for retailers/wholesalers
8. **Analytics**: Add sales and inventory analytics

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check your DATABASE_URL format
- Verify database credentials

### Authentication Issues
- Generate a new NEXTAUTH_SECRET
- Ensure NEXTAUTH_URL matches your app URL
- Check OAuth provider credentials if using social login

### Build Errors
- Run `npm run db:generate` after schema changes
- Clear `.next` folder and rebuild
- Check TypeScript errors with `npm run lint`

## Support

For issues or questions, refer to the main README.md file.

