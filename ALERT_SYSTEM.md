# SignalStreet Alert Intelligence System

Complete guide to the alert system architecture, algorithms, and usage.

## Overview

The SignalStreet alert system detects important market events and delivers them to users watching specific stocks. It includes:

- **Real-time event detection** from news sources
- **Intelligent sentiment analysis** (positive/negative/neutral)
- **Impact scoring** to categorize alert importance
- **Deduplication** to prevent duplicate alerts
- **Smart formatting** with visual indicators
- **Efficient pagination** for frontend display

## System Architecture

```
News Feed (NewsAPI)
    ↓
Ingestion Service
    ↓
Alert Intelligence (Sentiment + Impact Analysis)
    ↓
Alert Service (Deduplication + Storage)
    ↓
Supabase Database
    ↓
API Controller (Pagination)
    ↓
Frontend Dashboard (Grouped Display)
```

## Backend Components

### 1. Alert Intelligence (`src/utils/alert-intelligence.ts`)

Analyzes news content and generates smart alert messages.

#### Sentiment Analysis

Classifies text into three sentiments using keyword matching:

- **POSITIVE**: beat, growth, gain, profit, record, surge, upgrade, wins, success, bullish, rally, outperform
- **NEGATIVE**: crash, cut, decline, drop, fall, fraud, investigation, lawsuit, loss, miss, plunge, recall, war, downturn, bearish, weakness, underperform
- **NEUTRAL**: If positive and negative scores are equal

```typescript
const sentiment = analyzeSentiment("Tesla beats earnings expectations");
// → "positive"
```

#### Impact Scoring

Assigns a score (0-8+) based on event keywords:

- Base score: 1
- High-impact keywords (×2): acquisition, bankruptcy, billion, earnings, forecast, guidance, merger, sec, war, ipo, delisting, scandal, ceo, executive
- Medium-impact keywords (×1): analyst, contract, deal, launch, partnership, product, upgrade, downgrade, patent, settlement
- Sentiment boost: +1 if not neutral

**Thresholds:**
- Score ≥ 5: 🔴 **High Impact**
- Score ≥ 3: 🟡 **Medium**
- Score < 3: 🟢 **Low**

```typescript
const analysis = analyzeImpact("Apple earnings forecast misses guidance");
// → { sentiment: 'negative', score: 6, level: 'High', icon: '🔴' }
```

#### Smart Message Format

Generated format: `"🔴 High | NEGATIVE → Apple: Earnings forecast misses guidance"`

Breaking down the format:
- `🔴` - Impact level icon (🔴/🟡/🟢)
- `High` - Impact level (High/Medium/Low)
- `NEGATIVE` - Sentiment in uppercase
- `→` - Visual separator
- `Apple` - Company/stock symbol
- `Earnings forecast misses guidance` - Original news title

This format is parseable by the frontend to extract metadata.

### 2. Alert Service (`src/services/alert.service.ts`)

Manages alert lifecycle: detection, deduplication, and storage.

#### Process Flow

```typescript
async function processAlerts(event: AlertEvent): Promise<ProcessAlertsResult> {
  // 1. Validate event
  if (!event.company || !event.title) return result;
  
  // 2. Find watchlist users for this company
  const users = await supabase
    .from('watchlist')
    .select('user_id, stock_symbol')
    .eq('stock_symbol', event.company);
  
  // 3. Format alert message with intelligence
  const alertMessage = formatSmartAlert(
    event.company,
    event.title,
    event.content
  );
  
  // 4. For each user, check for duplicates
  for (const user of users) {
    const isDuplicate = await alertExists(
      user.user_id,
      user.stock_symbol,
      alertMessage
    );
    
    if (isDuplicate) continue;
    
    // 5. Insert new alert
    await supabase.from('alerts').insert([{
      user_id: user.user_id,
      stock_symbol: user.stock_symbol,
      message: alertMessage
    }]);
  }
}
```

#### Deduplication Strategy

Prevents exact duplicates using three-part matching:
- Same user_id
- Same stock_symbol
- Same message (after intelligent formatting)

Uses optimized query with `count: 'exact'` and `head: true` for efficiency.

#### Return Metrics

```typescript
{
  matchedUsers: 5,      // Users watching this stock
  insertedAlerts: 3,    // New alerts created
  duplicateAlerts: 2    // Skipped duplicates
}
```

### 3. API Controller (`src/app.controller.ts`)

HTTP endpoints for fetching alerts with pagination.

#### GET /alerts

**Query Parameters:**
- `offset` (optional, default: 0) - Number of alerts to skip
- `limit` (optional, default: 50, max: 100) - Number of alerts to fetch

**Response:**
```typescript
{
  data: Alert[],        // Array of alerts
  count: number,        // Total alert count in database
  hasMore: boolean      // Whether more alerts exist beyond this page
}
```

**Example:**
```
GET /alerts?offset=0&limit=50
→ { data: [...50 alerts], count: 350, hasMore: true }

GET /alerts?offset=50&limit=50
→ { data: [...next 50 alerts], count: 350, hasMore: true }
```

**Performance:**
- Efficient pagination with range queries
- Count optimization using `count: 'exact'` with `head: true`
- Sorted by `created_at DESC` (newest first)

## Frontend Components

### 1. Dashboard (`app/page.tsx`)

Main page displaying alerts grouped by impact level.

**Features:**
- Auto-refresh every 10 seconds
- Handles both paginated and legacy API responses
- Filters alerts by impact level
- Shows alert statistics (total count)
- Error handling with user-friendly messages

**Auto-Grouping Logic:**
```typescript
const highImpactAlerts = sortedAlerts.filter(a => a.message.startsWith('🔴'));
const mediumImpactAlerts = sortedAlerts.filter(a => a.message.startsWith('🟡'));
const lowImpactAlerts = sortedAlerts.filter(a => a.message.startsWith('🟢'));
```

**Performance Optimizations:**
- `useMemo` for filtering (recalculates only when alerts change)
- Low-impact section limited to 10 items (with count indicator for rest)
- Memoized sorting

### 2. AlertCard Component (`components/AlertCard.tsx`)

Displays a single alert with parsed metadata.

**Parsing Alert Message:**
```typescript
// Input: "🔴 High | NEGATIVE → Tesla: Stock plunges on guidance miss"
// Output: {
//   icon: '🔴',
//   level: 'High',
//   sentiment: 'NEGATIVE',
//   company: 'Tesla',
//   title: 'Stock plunges on guidance miss'
// }
```

**Visual Elements:**
- **Icon** (🔴/🟡/🟢) - Quick impact level visual
- **Company Badge** - Stock symbol
- **Level Badge** - Impact level (High/Medium/Low)
- **Sentiment Indicator** - Single letter (P/N/U) with color
- **Timestamp** - Formatted date/time
- **Title** - Original news headline

**Sentiment Colors:**
- 🟢 POSITIVE (green)
- 🔴 NEGATIVE (red)
- ⚫ NEUTRAL (gray)

### 3. Styling (`app/globals.css`)

Responsive design with impact-level color coding.

**Layout Sections:**
- Header with status indicator
- Grouped alert sections by impact
- Responsive grid layout
- Mobile optimizations

**Color Palette:**
- High Impact: Red (#dc2626)
- Medium: Amber (#f59e0b)
- Low Impact: Green (#10b981)
- Positive Sentiment: Green
- Negative Sentiment: Red
- Neutral: Gray

## Database Schema

### alerts table

| Field | Type | Constraints | Index |
|-------|------|-------------|-------|
| id | uuid | PK | Primary |
| user_id | uuid | FK, NOT NULL | For dedup queries |
| stock_symbol | string | NOT NULL | For dedup queries |
| message | string | NOT NULL | For dedup queries |
| created_at | timestamp | DEFAULT NOW() | For sorting |

**Composite Index for Deduplication:**
```sql
CREATE INDEX idx_alerts_user_stock_msg 
ON alerts(user_id, stock_symbol, message);
```

### watchlist table

| Field | Type | Constraints | Index |
|-------|------|-------------|-------|
| user_id | uuid | FK, NOT NULL | For matching |
| stock_symbol | string | NOT NULL | For matching |

**Composite Index for Matching:**
```sql
CREATE INDEX idx_watchlist_stock 
ON watchlist(stock_symbol);
```

## Implementation Examples

### Example 1: Processing a News Event

```typescript
// News article from NewsAPI
const event = {
  company: 'Apple',
  title: 'Apple misses Q3 earnings estimates',
  content: 'Apple reported earnings per share of $1.97...'
};

// Process the alert
const result = await processAlerts(event);

// Result:
// {
//   matchedUsers: 250,
//   insertedAlerts: 248,
//   duplicateAlerts: 2
// }

// Generated alert message:
// "🔴 High | NEGATIVE → Apple: Apple misses Q3 earnings estimates"
```

### Example 2: Fetching Alerts with Pagination

```typescript
// Frontend request
const response = await fetch('/alerts?offset=0&limit=50');
const { data, count, hasMore } = await response.json();

console.log(`${data.length} alerts of ${count} total`);
// Output: "50 alerts of 350 total"

if (hasMore) {
  console.log('More alerts available');
  // Load more...
}
```

### Example 3: Parsing Alert in Frontend

```typescript
const alert = {
  message: '🔴 High | NEGATIVE → Tesla: Guidance cut triggers stock slide'
};

const parsed = parseAlertMessage(alert.message);
// {
//   icon: '🔴',
//   level: 'High',
//   sentiment: 'NEGATIVE',
//   company: 'Tesla',
//   title: 'Guidance cut triggers stock slide'
// }

// Use for rendering
<span className="alert-card__icon">{parsed.icon}</span>
<span className="alert-card__symbol">{parsed.company}</span>
<span className={`impact--${parsed.level.toLowerCase()}`}>
  {parsed.level}
</span>
```

## Performance Considerations

### Query Optimization

1. **Watchlist Matching** - Uses indexed `stock_symbol`
   ```typescript
   .from('watchlist')
   .select('user_id, stock_symbol')
   .eq('stock_symbol', event.company)  // Indexed
   ```

2. **Deduplication Check** - Uses composite index
   ```typescript
   .from('alerts')
   .select('id', { count: 'exact', head: true })
   .eq('user_id', userId)
   .eq('stock_symbol', stockSymbol)
   .eq('message', alertMessage)
   ```

3. **Alert Fetching** - Uses efficient pagination
   ```typescript
   .from('alerts')
   .select('...')
   .order('created_at', { ascending: false })
   .range(offset, offset + limit - 1)
   ```

### Frontend Performance

- **Memoization**: Alert filtering uses `useMemo` to avoid recalculation
- **CSS Animations**: Pulse indicator uses CSS only (no JS)
- **Limited Rendering**: Low-impact section shows only 10 items
- **Efficient Parsing**: Regex-based message parsing runs only on render

### Scalability

For large deployments (1000+ alerts/minute):

1. **Batch Processing**: Process alerts in batches of 100-1000
2. **Background Jobs**: Move alert processing to job queue
3. **Caching**: Cache watchlist users by stock_symbol
4. **Database Sharding**: Partition alerts by user_id or timestamp
5. **API Rate Limiting**: Implement rate limiting on /alerts endpoint

## Logging

All operations include emoji-based logs for clarity:

- 📋 Processing started
- ✅ Operation succeeded
- ❌ Error occurred
- ⏭️ Duplicate skipped
- 📌 Alert inserted
- 📊 Summary metrics
- ⚪ No matches found

Example log output:
```
📋 Processing alert event for company: Tesla
✅ Found 50 users watching Tesla
💬 Alert message: 🔴 High | NEGATIVE → Tesla: Guidance misses expectations
⏭️ Skipped duplicate alert for user: user123
📌 Alert inserted for user: user456
📊 Alert processing complete: matched=50, inserted=48, duplicates=2
```

## Testing Guide

### Unit Tests: Sentiment Analysis

```typescript
describe('Sentiment Analysis', () => {
  test('should detect positive sentiment', () => {
    const result = analyzeSentiment('Apple beats earnings and guides higher');
    expect(result).toBe('positive');
  });

  test('should detect negative sentiment', () => {
    const result = analyzeSentiment('Tesla crashes after investigation');
    expect(result).toBe('negative');
  });

  test('should detect neutral sentiment', () => {
    const result = analyzeSentiment('Microsoft announces new partnership');
    expect(result).toBe('neutral');
  });
});
```

### Unit Tests: Impact Scoring

```typescript
describe('Impact Scoring', () => {
  test('high impact earnings event', () => {
    const result = analyzeImpact('Apple earnings beat guidance');
    expect(result.level).toBe('High');
    expect(result.score).toBeGreaterThanOrEqual(5);
  });

  test('medium impact product launch', () => {
    const result = analyzeImpact('Company launches new product');
    expect(result.level).toBe('Medium');
  });
});
```

### Integration Tests: Alert Processing

```typescript
describe('Alert Processing', () => {
  test('should create alerts for watchlist users', async () => {
    const result = await processAlerts({
      company: 'Tesla',
      title: 'Earnings beat expectations',
      content: '...'
    });
    
    expect(result.matchedUsers).toBeGreaterThan(0);
    expect(result.insertedAlerts).toBeGreaterThan(0);
  });

  test('should not duplicate alerts', async () => {
    // Process same event twice
    const result1 = await processAlerts(event);
    const result2 = await processAlerts(event);
    
    expect(result2.duplicateAlerts).toBeGreaterThan(0);
  });
});
```

### E2E Tests: Frontend

```typescript
describe('Alert Dashboard', () => {
  test('should load and display alerts', async () => {
    await page.goto('http://localhost:3000');
    const alerts = await page.locator('.alert-card');
    expect(alerts).toBeDefined();
  });

  test('should group alerts by impact level', async () => {
    const highSection = await page.locator('.alerts-section--high');
    const mediumSection = await page.locator('.alerts-section--medium');
    expect(highSection).toBeDefined();
    expect(mediumSection).toBeDefined();
  });
});
```

## Troubleshooting

### Alerts not appearing

1. Check watchlist has entries
   ```sql
   SELECT COUNT(*) FROM watchlist WHERE stock_symbol = 'AAPL';
   ```

2. Check alert processing logs
   ```bash
   # Backend logs should show:
   # 📋 Processing alert event for company: Apple
   # ✅ Found N users watching Apple
   ```

3. Verify API endpoint
   ```bash
   curl http://localhost:3000/alerts
   ```

### Duplicate alerts appearing

1. Check if message format changed (would bypass dedup)
2. Verify composite index exists
3. Check for recent schema changes

### Performance issues

1. Check watchlist size
   ```sql
   SELECT stock_symbol, COUNT(*) as users 
   FROM watchlist 
   GROUP BY stock_symbol 
   ORDER BY users DESC;
   ```

2. Monitor pagination query speed
3. Check for missing indexes

## Future Enhancements

1. **ML-based Sentiment Analysis**: Replace keyword matching with NLP model
2. **User Preferences**: Allow customizing impact thresholds
3. **Alert Scheduling**: Delay low-impact alerts (digest mode)
4. **Historical Analysis**: Store impact prediction accuracy
5. **A/B Testing**: Test different keyword weights
6. **Real-time Streaming**: WebSocket-based alerts instead of polling
7. **Smart Filtering**: ML to predict user interest in alerts
8. **Multi-source Detection**: Aggregate from multiple news sources
9. **Event Clustering**: Group related alerts (same event from multiple sources)
10. **Price Integration**: Correlate alerts with stock price movement

## Maintenance

### Weekly Tasks

- Monitor average processing time
- Check for stuck jobs
- Review error logs

### Monthly Tasks

- Analyze keyword effectiveness
- Update keyword lists based on market trends
- Optimize underperforming queries

### Quarterly Tasks

- Review false positive rates
- Adjust impact thresholds
- A/B test formatting changes

## Contributors

- Alert Intelligence: Sentiment analysis & impact scoring
- Backend API: NestJS controller & service
- Frontend: React dashboard & AlertCard component
- Database: Supabase schema & indexes
