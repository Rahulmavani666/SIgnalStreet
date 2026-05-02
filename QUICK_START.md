# SignalStreet Quick Start Guide

Get the alert system running in 5 minutes.

## Prerequisites

- Node.js 18+
- TypeScript
- Supabase account with tables
- Environment variables configured

## Quick Setup

### 1. Backend Environment

```bash
cd backend
npm install
```

Create `.env.local`:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
```

### 2. Database Schema

Run these SQL commands in Supabase:

```sql
-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  stock_symbol TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create watchlist table
CREATE TABLE IF NOT EXISTS watchlist (
  user_id UUID NOT NULL,
  stock_symbol TEXT NOT NULL,
  PRIMARY KEY (user_id, stock_symbol)
);

-- Create indexes for performance
CREATE INDEX idx_alerts_user_stock_msg 
ON alerts(user_id, stock_symbol, message);

CREATE INDEX idx_watchlist_stock 
ON watchlist(stock_symbol);
```

### 3. Test Alert Processing

```typescript
import { processAlerts } from './src/services/alert.service';

// Test with a sample event
const result = await processAlerts({
  company: 'AAPL',
  title: 'Apple beats Q3 earnings',
  content: 'Apple reported record-breaking earnings'
});

console.log(result);
// Output: { matchedUsers: N, insertedAlerts: M, duplicateAlerts: K }
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Add to `.env.local`:
```env
NEXT_PUBLIC_ALERTS_API_URL=http://localhost:3000/alerts
```

### 5. Run Both Services

**Backend (Terminal 1):**
```bash
cd backend
npm run start:dev
```
Backend runs on `http://localhost:3000`

**Frontend (Terminal 2):**
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3000` (or next available port)

### 6. Test the Flow

1. Visit `http://localhost:3000` (frontend)
2. Should show "No alerts yet"
3. In backend, trigger an alert:
   ```bash
   curl -X POST http://localhost:3000/alerts \
     -H "Content-Type: application/json" \
     -d '{"company":"AAPL","title":"Apple beats earnings","content":"..."}'
   ```
4. Frontend auto-refreshes (10 seconds) - alert appears

## Key Files

| File | Purpose |
|------|---------|
| `backend/src/utils/alert-intelligence.ts` | Sentiment & impact analysis |
| `backend/src/services/alert.service.ts` | Alert processing & dedup |
| `backend/src/app.controller.ts` | API endpoints (/alerts) |
| `frontend/app/page.tsx` | Dashboard & alert grouping |
| `frontend/components/AlertCard.tsx` | Alert display component |
| `frontend/app/globals.css` | Styling |

## Common Tasks

### Add a New Keyword

```typescript
// In alert-intelligence.ts
const POSITIVE_KEYWORDS = [
  // ... existing
  'amazing',  // Add your keyword
];
```

### Change Impact Thresholds

```typescript
// In analyzeImpact() function
if (score >= 6) {  // Changed from 5
  return { sentiment, score, level: 'High', icon: '🔴' };
}
```

### Test Sentiment Analysis

```typescript
import { analyzeSentiment } from './src/utils/alert-intelligence';

const sentiment = analyzeSentiment('Apple beats earnings and guides higher');
console.log(sentiment); // 'positive'
```

### Test Impact Scoring

```typescript
import { analyzeImpact } from './src/utils/alert-intelligence';

const analysis = analyzeImpact('Tesla earnings miss and guidance cut');
console.log(analysis);
// { sentiment: 'negative', score: 7, level: 'High', icon: '🔴' }
```

### Check Duplicate Prevention

```typescript
import { processAlerts } from './src/services/alert.service';

const event = {
  company: 'AAPL',
  title: 'Apple beats Q3',
  content: 'Record earnings'
};

// First time
const result1 = await processAlerts(event);
console.log(result1.insertedAlerts); // > 0

// Second time (same event)
const result2 = await processAlerts(event);
console.log(result2.duplicateAlerts); // > 0
```

## API Reference

### GET /alerts

Fetch alerts with pagination.

```bash
# Get first 50 alerts
curl http://localhost:3000/alerts

# Get next 50 (offset by 50)
curl http://localhost:3000/alerts?offset=50&limit=50

# Custom limit (max 100)
curl http://localhost:3000/alerts?limit=100
```

Response:
```json
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "stock_symbol": "AAPL",
      "message": "🔴 High | NEGATIVE → Apple: Earnings miss guidance",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 350,
  "hasMore": true
}
```

## Alert Message Format

All alerts follow this format:
```
🔴 High | NEGATIVE → Tesla: Stock drops on guidance cut
├─ Icon: 🔴 (High), 🟡 (Medium), 🟢 (Low)
├─ Level: High, Medium, or Low
├─ Sentiment: POSITIVE, NEGATIVE, or NEUTRAL
├─ Symbol: Company/stock symbol
└─ Title: Original news headline
```

## Debugging

### Check Backend Logs

```bash
# Should see logs like:
# 📋 Processing alert event for company: Apple
# ✅ Found 50 users watching Apple
# 💬 Alert message: 🔴 High | NEGATIVE → Apple: Earnings miss
# 📊 Alert processing complete: matched=50, inserted=48, duplicates=2
```

### Check Frontend Network

Open DevTools → Network → Filter by `/alerts`
- Should see requests every 10 seconds
- Response should have { data: [...], count: N, hasMore: boolean }

### Verify Database

```sql
-- Check alerts count
SELECT COUNT(*) as total FROM alerts;

-- Check recent alerts
SELECT stock_symbol, message, created_at 
FROM alerts 
ORDER BY created_at DESC 
LIMIT 5;

-- Check watchlist size
SELECT COUNT(*) as total FROM watchlist;
```

## Next Steps

1. Read [ALERT_SYSTEM.md](./ALERT_SYSTEM.md) for detailed documentation
2. Review code comments in key files
3. Run tests: `npm test`
4. Deploy to production when ready

## Support

- Backend issues: Check `backend/src/main.ts` logs
- Frontend issues: Check browser DevTools console
- Database issues: Check Supabase dashboard
- API issues: Test with `curl` commands

---

**Status**: ✅ Production Ready (MVP)
**Last Updated**: 2024-01-15
**Maintainer**: SignalStreet Team
