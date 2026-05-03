# SignalStreet - Landing Page & Authentication Setup

This guide covers the new landing page, authentication system, and protected routes that have been added to SignalStreet.

## What's New

### 1. **Landing Page** (`/landing`)
A professional marketing page that showcases:
- Hero section with key features
- Feature highlights with icons
- Pricing tiers (Starter, Professional, Enterprise)
- Call-to-action sections
- Responsive design with Tailwind CSS

### 2. **Authentication System**
Built on Supabase with the following components:

#### Auth Context (`lib/auth-context.tsx`)
Provides authentication state and methods:
- `user` - Current authenticated user or null
- `loading` - Loading state during auth checks
- `signUp(email, password)` - Register new user
- `signIn(email, password)` - Login user
- `signOut()` - Logout user

#### Auth Pages
- **Login** (`/auth/login`) - Sign in form with error handling
- **Signup** (`/auth/signup`) - Registration form with validation
- **Callback** (`/auth/callback`) - Handles Supabase email confirmation

### 3. **Protected Dashboard** (`/dashboard`)
The original alerts dashboard is now protected:
- Redirects unauthenticated users to `/landing`
- Displays user email in navigation
- Sign out button

### 4. **Routing Structure**
```
/                   → Redirects to /landing
/landing            → Public landing page
/auth/login         → Public login page
/auth/signup        → Public signup page
/dashboard          → Protected dashboard (requires auth)
/auth/callback      → Supabase email confirmation handler
```

## Setup Instructions

### 1. Install Dependencies
```bash
cd frontend
npm install
```

This installs new auth-related packages:
- `@supabase/ssr` - Server-side rendering support
- `@supabase/supabase-js` - Supabase client library

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Then fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_ALERTS_API_URL=http://localhost:3000/alerts
```

Get these values from your Supabase project:
1. Go to https://supabase.com
2. Create a new project or open existing one
3. Settings → API → Copy "Project URL" and "anon key"

### 3. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000`

## User Flow

### New User
1. Land on `/landing` page
2. Click "Get Started" or "Start Free Trial"
3. Redirected to `/auth/signup`
4. Fill in email and password
5. Confirm email (Supabase sends confirmation link)
6. Redirected to `/auth/login`
7. Sign in with credentials
8. Redirected to `/dashboard`

### Returning User
1. Land on `/landing` page
2. Click "Sign In"
3. Enter credentials on `/auth/login`
4. Redirected to `/dashboard`

### Signed In User
- Visiting `/landing` redirects to `/dashboard`
- Visiting `/` redirects to `/landing` (which redirects to `/dashboard` if signed in)

## Styling

The landing page uses:
- **Tailwind CSS** - Utility-first CSS framework
- **Custom globals.css** - Additional custom styles
- **Dark theme** - Slate gray with blue/cyan accents
- **Responsive design** - Mobile, tablet, and desktop layouts

## Authentication Features

✓ Email/password authentication
✓ Email confirmation requirement
✓ Session persistence across browser refresh
✓ Real-time auth state updates
✓ Protected routes with redirects
✓ Loading states during auth checks
✓ Error handling with user-friendly messages
✓ Sign out functionality

## Backend Integration

The frontend connects to the NestJS backend at:
```
http://localhost:3000/alerts
```

This is configurable via `NEXT_PUBLIC_ALERTS_API_URL` environment variable.

### Backend Setup (if not already done)
```bash
cd backend
npm install
npm run start:dev
```

## Demo Credentials

For testing without email confirmation:
- Email: `demo@signalstreet.com`
- Password: `DemoPassword123!`

(These are displayed on the login page as a reminder)

## Customization

### Change Colors
Edit `app/globals.css` and update Tailwind classes in component files.

### Change Branding
- Logo text: Search for "SignalStreet" in landing/page.tsx
- Favicon: Replace `public/favicon.ico`
- Meta tags: Update `app/layout.tsx` metadata

### Add More Pages
Create new routes in `app/` directory:
```
app/
  features/
    page.tsx      → /features
  pricing/
    page.tsx      → /pricing
  blog/
    page.tsx      → /blog
```

### Protect Other Routes
Wrap components with auth check:
```typescript
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/landing");
    }
  }, [user, loading, router]);

  if (loading) return <div>Loading...</div>;
  
  return <div>Protected content</div>;
}
```

## Troubleshooting

### "NEXT_PUBLIC_SUPABASE_URL is not set"
- Ensure `.env.local` exists and is in the `frontend/` directory
- Contains correct Supabase URL and key
- Restart dev server after updating env variables

### Email confirmation not working
- Check Supabase project "Auth" settings
- Ensure email provider is configured
- Check spam folder for confirmation emails

### Infinite redirect loops
- Check that `/landing` and `/auth/*` pages don't have useAuth redirects
- Verify backend is running if seeing 500 errors from alerts fetch

### Session not persisting
- Check browser cookies are enabled
- Ensure Supabase URL and key are correct
- Check Supabase project is active (not paused)

## Next Steps

1. **Customize Landing Page** - Update copy, colors, and features list
2. **Add User Profile Page** - `/profile` or `/settings`
3. **Implement Watchlist Management** - Let users manage stocks they track
4. **Add Email Notifications** - Notify users of high-impact alerts
5. **Integrate Payment Processing** - For paid tiers (Stripe/Lemonsqueezy)
6. **Add Analytics** - Track user engagement and conversion
