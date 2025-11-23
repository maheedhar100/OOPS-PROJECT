# Live MART - Online Delivery System

A comprehensive e-commerce platform connecting Customers, Retailers, and Wholesalers with a modern, creative UI.

## Features

### 🎯 Core Functionality
- **Multi-Role Authentication**: Customer, Retailer, and Wholesaler roles
- **Smart Search & Filtering**: Advanced search with category, price, and location filters
- **Order Management**: Complete order lifecycle with real-time tracking
- **Payment Integration**: Online and offline payment options
- **Feedback System**: Product reviews and ratings
- **Location-Based Services**: Google Maps integration for nearby shops

### 🎨 User Interface
- Modern, creative design with gradient themes
- Responsive layout for all devices
- Smooth animations and transitions
- Intuitive navigation

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **State Management**: Zustand, React Query
- **UI Components**: Radix UI, Lucide Icons

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd live-mart
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
- Database URL
- NextAuth secret
- OAuth provider credentials (Google, Facebook)
- Payment gateway keys (Stripe)
- Google Maps API key

4. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
live-mart/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Dashboard pages for each role
│   ├── products/          # Product pages
│   └── page.tsx           # Home page
├── components/            # React components
├── lib/                   # Utility functions
├── prisma/                # Database schema
└── types/                 # TypeScript types
```

## User Roles

### Customer
- Browse and search products
- Add to cart and place orders
- Track orders in real-time
- Provide feedback

### Retailer
- Manage inventory
- Process customer orders
- Place orders with wholesalers
- View analytics

### Wholesaler
- Manage bulk inventory
- Process retailer orders
- Track retailer transactions
- Update stock levels

## API Routes

- `/api/auth/*` - Authentication endpoints
- `/api/products` - Product management
- `/api/categories` - Category management
- `/api/orders` - Order management
- `/api/cart` - Shopping cart operations
- `/api/feedback` - Feedback and reviews

## Development

### Database Management
```bash
# Generate Prisma Client
npm run db:generate

# Push schema changes
npm run db:push

# Open Prisma Studio
npm run db:studio

# Create migration
npm run db:migrate
```

## Deployment

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## Contributing

This is a project for educational purposes. Feel free to fork and enhance!

## License

MIT License

## Support

For issues and questions, please open an issue on the repository.

---

Built with ❤️ using Next.js and TypeScript

