# MANAM MART - Presentation Documentation
## 10-Slide PowerPoint Presentation

---

## SLIDE 1: TITLE SLIDE

**MANAM MART**
*Multi-Role E-Commerce Platform*

**Comprehensive Documentation**
- Complete Feature Overview
- Technology Stack
- Module Breakdown
- System Architecture

*Presented by: Development Team*

---

## SLIDE 2: PROJECT OVERVIEW

### What is MANAM MART?

**A comprehensive B2B2C e-commerce platform** connecting:
- **Wholesalers** → Bulk product suppliers
- **Retailers** → Store owners and resellers  
- **Customers** → End consumers

### Key Highlights
- ✅ Multi-role authentication system
- ✅ Real-time inventory management
- ✅ Order tracking & fulfillment
- ✅ Payment gateway integration
- ✅ Location-based shop discovery
- ✅ Analytics & reporting dashboard

### Platform Statistics
- **3 User Roles**: Customer, Retailer, Wholesaler
- **5+ Core Modules**: Registration, Dashboard, Search, Orders, Feedback
- **100% Responsive**: Web-first design

---

## SLIDE 3: TECHNOLOGY STACK

### Frontend Technologies
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **React Query** - Data fetching & caching
- **NextAuth.js** - Authentication system

### Backend Technologies
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Database management
- **PostgreSQL** - Primary database (Railway)
- **Node.js** - Runtime environment

### Third-Party Integrations
- **Razorpay** - Payment gateway
- **Google OAuth** - Social authentication
- **OpenAI API** - Chatbot intelligence
- **SMTP** - Email notifications (OTP)

### Development Tools
- **Git** - Version control
- **Prisma Studio** - Database GUI
- **ESLint** - Code linting

---

## SLIDE 4: CORE MODULES & FEATURES

### Module 1: Registration & Authentication
- ✅ Multi-role registration (Customer/Retailer/Wholesaler)
- ✅ OTP-based email verification
- ✅ Google OAuth integration
- ✅ Secure password hashing
- ✅ Session management

### Module 2: User Dashboards
- ✅ Role-specific dashboards
- ✅ Real-time statistics
- ✅ Quick action cards
- ✅ Recent activity feeds
- ✅ Performance metrics

### Module 3: Product Management
- ✅ Product CRUD operations
- ✅ Bulk product upload
- ✅ Category management
- ✅ Stock tracking
- ✅ Image upload support
- ✅ Proxy product system (Retailer → Wholesaler)

### Module 4: Search & Navigation
- ✅ Advanced search filters
- ✅ Category-based browsing
- ✅ Price range filters
- ✅ Stock availability filters
- ✅ Location-based shop discovery
- ✅ Distance calculation

---

## SLIDE 5: ORDER & PAYMENT MODULE

### Order Management
- ✅ Online & offline order placement
- ✅ Real-time order tracking
- ✅ Order status updates (Pending → Delivered)
- ✅ Order history & details
- ✅ Order cancellation
- ✅ Multi-item cart system

### Payment Integration
- ✅ Razorpay payment gateway
- ✅ Multiple payment methods (UPI, Cards, Net Banking)
- ✅ Secure transaction processing
- ✅ Payment status tracking
- ✅ Order confirmation emails

### Order Fulfillment
- ✅ Automatic stock deduction
- ✅ Order notifications (Email/SMS)
- ✅ Delivery address management
- ✅ Order status workflow

---

## SLIDE 6: INVENTORY & STOCK MANAGEMENT

### Wholesaler Features
- ✅ Bulk product management
- ✅ Wholesale pricing
- ✅ Inventory tracking
- ✅ Retailer network management
- ✅ Order fulfillment dashboard

### Retailer Features
- ✅ Local product management
- ✅ Proxy product system (from wholesalers)
- ✅ Stock synchronization
- ✅ Customer order tracking
- ✅ Revenue analytics

### Stock Updates
- ✅ Automatic stock reduction on order
- ✅ Low stock alerts
- ✅ Out-of-stock notifications
- ✅ Real-time inventory sync

---

## SLIDE 7: ANALYTICS & REPORTING

### Dashboard Analytics
- ✅ Total products count
- ✅ Active retailers/wholesalers
- ✅ Total revenue tracking
- ✅ Pending orders count
- ✅ Growth metrics (%)

### Reports Available
- ✅ Sales reports
- ✅ Order reports
- ✅ Product performance
- ✅ Revenue analytics
- ✅ Customer insights

### Real-Time Updates
- ✅ Live statistics
- ✅ Auto-refresh data
- ✅ Performance indicators
- ✅ Trend analysis

---

## SLIDE 8: ADDITIONAL FEATURES

### Location Services
- ✅ Indian cities & states selection
- ✅ Distance-based shop discovery
- ✅ Geolocation integration
- ✅ Address management

### Communication
- ✅ AI-powered chatbot (OpenAI)
- ✅ Email notifications
- ✅ SMS notifications (Twilio)
- ✅ Order status updates

### Feedback & Reviews
- ✅ Product ratings & reviews
- ✅ Customer feedback collection
- ✅ Review visibility on product pages
- ✅ Order-based review validation

### User Experience
- ✅ Responsive design (Mobile/Tablet/Desktop)
- ✅ Modern UI/UX (Barcelona theme inspired)
- ✅ Fast page loads
- ✅ Intuitive navigation

---

## SLIDE 9: SYSTEM ARCHITECTURE

### Architecture Overview
```
┌─────────────────┐
│   Frontend      │  Next.js 14 + React + TypeScript
│   (Client)      │  Tailwind CSS + React Query
└────────┬────────┘
         │
┌────────▼────────┐
│   API Layer     │  Next.js API Routes
│   (Serverless)  │  NextAuth.js
└────────┬────────┘
         │
┌────────▼────────┐
│   Database      │  PostgreSQL (Railway)
│   (Prisma ORM)  │  Prisma Client
└─────────────────┘
```

### Data Flow
1. **User Action** → Frontend Component
2. **API Request** → Next.js API Route
3. **Database Query** → Prisma ORM
4. **Response** → Frontend Update
5. **Real-time Sync** → React Query Cache

### Security Features
- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Secure API endpoints
- ✅ Password hashing (bcrypt)
- ✅ Session management

---

## SLIDE 10: FUTURE ENHANCEMENTS & CONCLUSION

### Planned Enhancements
- 📱 Mobile app (React Native)
- 📊 Advanced analytics dashboard
- 🤖 Enhanced AI chatbot features
- 📦 Multi-warehouse management
- 🚚 Delivery partner integration
- 💬 Real-time chat support
- 📈 Predictive analytics
- 🌍 Multi-language support

### Key Achievements
✅ **Complete B2B2C Platform**
✅ **3 User Roles with Distinct Features**
✅ **Secure Payment Integration**
✅ **Real-time Inventory Management**
✅ **Modern, Responsive UI/UX**
✅ **Scalable Architecture**

### Technology Highlights
- **Modern Stack**: Next.js 14, TypeScript, Prisma
- **Cloud Database**: PostgreSQL on Railway
- **Payment Gateway**: Razorpay integration
- **AI Integration**: OpenAI chatbot
- **Authentication**: NextAuth.js + OAuth

### Thank You!
**MANAM MART** - Connecting Wholesalers, Retailers & Customers

*Questions?*

---

## APPENDIX: Detailed Module Breakdown

### Module 1: Registration & Sign-Up
- Multi-role registration form
- OTP email verification
- Google/Facebook OAuth
- Location selection (Indian cities/states)
- Shop creation for Retailers/Wholesalers

### Module 2: User Dashboards
- **Customer Dashboard**: Orders, Cart, Profile, Reviews
- **Retailer Dashboard**: Products, Orders, Analytics, Settings
- **Wholesaler Dashboard**: Bulk Products, Retailers, Orders, Reports

### Module 3: Search & Navigation
- Product search with filters
- Category browsing
- Price range filters
- Stock availability filters
- Location-based shop discovery
- Distance calculation

### Module 4: Order & Payment Management
- Shopping cart functionality
- Checkout process
- Payment gateway integration (Razorpay)
- Order placement & confirmation
- Order tracking
- Order cancellation

### Module 5: Feedback & Dashboard Updates
- Product reviews & ratings
- Order-based feedback
- Real-time order status
- Email/SMS notifications
- Delivery confirmations

---

## Technical Specifications

### Database Schema
- **Users**: Customer, Retailer, Wholesaler roles
- **Products**: With categories, stock, pricing
- **Orders**: With items, status, payment
- **Shops**: Retailer & Wholesaler shops
- **Feedback**: Product reviews & ratings
- **Cart**: Shopping cart items

### API Endpoints
- `/api/auth/*` - Authentication
- `/api/products/*` - Product management
- `/api/orders/*` - Order management
- `/api/retailer/*` - Retailer operations
- `/api/wholesaler/*` - Wholesaler operations
- `/api/chat` - Chatbot API

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection
- `NEXTAUTH_SECRET` - Session encryption
- `RAZORPAY_KEY_ID` - Payment gateway
- `OPENAI_API_KEY` - Chatbot integration
- `SMTP_*` - Email configuration

---

*End of Documentation*

