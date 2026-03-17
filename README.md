# ExamAI - AI-Powered Exam Notes Generator

A full-stack web application that generates structured, exam-ready answers for board and university examinations using Google Gemini AI.

## Features

### Authentication
- Email/Password signup and login
- Google OAuth integration
- Secure user profiles with Supabase Auth

### Answer Generation
- Generate 2-mark, 5-mark, and 10-mark answers
- Two modes: School (Class 10-12) and College (University)
- Optional diagram descriptions
- AI-powered by Google Gemini 1.5 Flash

### Usage Tracking
- Free tier: 2 free answers per type (6 total)
- Daily limit: 20 answers per day for all users
- Automatic midnight IST reset
- Real-time usage tracking

### Pricing & Payments
**Subscription Plans:**
- Daily: ₹9/day
- Weekly: ₹39/week
- Monthly: ₹99/month

**Top-up Options:**
- ₹5 for 10 extra answers (same day only)
- ₹10 for 20 extra answers (same day only)

Payments processed securely via Razorpay.

### User Dashboard
- Answer generator form
- Usage statistics
- Answer history (last 5 answers)
- Plan status and expiry
- Profile management

### User Profile
- Edit profile name
- View payment history
- Track total answers generated
- Logout functionality

## Tech Stack

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Lucide React (icons)
- Vite

### Backend
- Supabase (Database + Auth)
- Supabase Edge Functions (Serverless)
- Google Gemini 1.5 Flash API
- Razorpay Payment Gateway

### Database
- PostgreSQL (via Supabase)
- Row Level Security (RLS) enabled
- Three main tables: users, payments, answers

## Setup Instructions

### 1. Prerequisites
- Node.js 18+ installed
- Supabase account
- Google Cloud account (for Gemini API)
- Razorpay account

### 2. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. The database schema is already created via migrations
3. Configure Google OAuth provider:
   - Go to Authentication > Providers > Google
   - Enable Google provider
   - Add your Google OAuth credentials
   - Add authorized redirect URL: `https://your-project.supabase.co/auth/v1/callback`

### 3. Google Gemini API Setup

1. Go to https://makersuite.google.com/app/apikey
2. Create a new API key
3. Copy the API key for later use

### 4. Razorpay Setup

1. Sign up at https://razorpay.com
2. Get your Key ID and Key Secret from the dashboard
3. Note: Use test mode for development

### 5. Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 6. Edge Function Secrets

The following secrets are automatically configured in Supabase Edge Functions:
- `GEMINI_API_KEY` - Your Google Gemini API key
- `RAZORPAY_KEY_SECRET` - Your Razorpay secret key
- `SUPABASE_URL` - Auto-configured
- `SUPABASE_SERVICE_ROLE_KEY` - Auto-configured

### 7. Install Dependencies

```bash
npm install
```

### 8. Run Development Server

```bash
npm run dev
```

The app will be available at http://localhost:5173

### 9. Build for Production

```bash
npm run build
```

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
4. Deploy

## Database Schema

### users
- `id` - UUID (primary key, references auth.users)
- `email` - User email
- `name` - Display name
- `avatar_url` - Profile picture URL
- `searches_2mark` - Free 2-mark answers used
- `searches_5mark` - Free 5-mark answers used
- `searches_10mark` - Free 10-mark answers used
- `plan_type` - Current plan (free/day/week/month)
- `plan_expiry` - Plan expiration date
- `daily_answers_used` - Answers used today
- `daily_answers_cap` - Daily answer limit
- `daily_reset_date` - Last reset date
- `total_answers_generated` - Lifetime count
- `created_at` - Account creation date

### payments
- `id` - UUID (primary key)
- `user_id` - References users table
- `plan_type` - Plan purchased
- `amount` - Amount in paise
- `razorpay_payment_id` - Transaction ID
- `payment_type` - subscription or topup
- `created_at` - Payment timestamp

### answers
- `id` - UUID (primary key)
- `user_id` - References users table
- `subject` - Subject name
- `topic` - Topic name
- `answer_type` - 2mark/5mark/10mark
- `education_level` - school/college
- `include_diagram` - Boolean
- `answer_content` - Generated answer text
- `created_at` - Generation timestamp

## API Endpoints

### Edge Functions

**generate-answer**
- Method: POST
- Auth: Required (Bearer token)
- Body: `{ subject, topic, answerType, educationLevel, includeDiagram }`
- Returns: Generated answer and usage stats

**process-payment**
- Method: POST
- Auth: Required (Bearer token)
- Body: `{ razorpay_payment_id, razorpay_order_id, razorpay_signature, planType, amount, paymentType }`
- Returns: Payment confirmation

## Security Features

- Row Level Security (RLS) on all tables
- JWT-based authentication
- Server-side API key storage
- Payment signature verification
- Secure session management

## SEO Optimization

Optimized for keywords:
- AI exam notes generator India
- Structured exam answers
- Board exam notes AI
- University exam notes
- CBSE notes generator

## License

This project is proprietary software.

## Support

For issues or questions, please contact support.
