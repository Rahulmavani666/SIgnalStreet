# SignalStreet Alert System - Deployment & Testing Checklist

Complete checklist for deploying and validating the alert system.

## Pre-Deployment

### Code Quality
- [ ] All TypeScript files compile without errors (`npm run build`)
- [ ] ESLint passes (`npm run lint`)
- [ ] No console errors in development
- [ ] Code follows project conventions
- [ ] All comments are clear and helpful

### Backend Setup
- [ ] Supabase URL configured in `.env.local`
- [ ] Supabase anon key configured
- [ ] Database tables created (alerts, watchlist)
- [ ] Indexes created for performance
- [ ] Backend starts without errors (`npm run start:dev`)

### Frontend Setup
- [ ] `NEXT_PUBLIC_ALERTS_API_URL` configured
- [ ] Points to correct backend URL
- [ ] Frontend starts without errors (`npm run dev`)
- [ ] No build warnings

## Unit Testing

### Sentiment Analysis
```bash
npm test -- alert-intelligence.test.ts
```

- [ ] Positive keyword detection works
  - Test: "Apple beats earnings guidance" → "positive"
- [ ] Negative keyword detection works
  - Test: "Tesla plunges after investigation" → "negative"
- [ ] Neutral detection works
  - Test: "Company announces new launch" → "neutral"
- [ ] Multiple keywords considered
  - Test: "Gains offset losses" → correct score

### Impact Scoring
```bash
npm test -- analyzeImpact.test.ts
```

- [ ] High-impact events detected (score ≥ 5)
  - Test: "Earnings miss guidance" → "High"
- [ ] Medium-impact events detected (score ≥ 3)
  - Test: "Product launch deal" → "Medium"
- [ ] Low-impact events detected (score < 3)
  - Test: "Company statement" → "Low"
- [ ] Sentiment boosts score
  - Test: Negative sentiment increases score
- [ ] Keyword multipliers work
  - Test: High-impact keywords weighted ×2

### Alert Formatting
```bash
npm test -- formatSmartAlert.test.ts
```

- [ ] Format includes icon (🔴/🟡/🟢)
- [ ] Format includes level (High/Medium/Low)
- [ ] Format includes sentiment (POSITIVE/NEGATIVE/NEUTRAL)
- [ ] Format includes company name
- [ ] Format includes title
- [ ] Message is parseable by frontend

### Alert Service
```bash
npm test -- alert.service.test.ts
```

- [ ] Creates alerts for watchlist users
- [ ] Skips duplicate alerts
- [ ] Returns correct metrics (matchedUsers, insertedAlerts, duplicateAlerts)
- [ ] Handles missing watchlist gracefully
- [ ] Handles database errors gracefully
- [ ] Logs all operations

## Integration Testing

### Database Integration
- [ ] Can fetch watchlist users from database
- [ ] Can insert alerts into database
- [ ] Can check for duplicates via query
- [ ] Indexes are being used (check query plans)
- [ ] No N+1 query problems
- [ ] Connection pooling working

### API Integration
```bash
# Test alerts endpoint
curl http://localhost:3000/alerts
curl http://localhost:3000/alerts?offset=0&limit=50
curl http://localhost:3000/alerts?limit=100
```

- [ ] Returns data in correct format
- [ ] Pagination works (offset/limit)
- [ ] Total count is accurate
- [ ] hasMore flag is correct
- [ ] Alerts are sorted by newest first
- [ ] Error handling returns proper status codes

### Alert Processing Pipeline
- [ ] News event is processed
- [ ] Sentiment is analyzed correctly
- [ ] Impact is scored correctly
- [ ] Message is formatted
- [ ] Watchlist users are found
- [ ] Duplicates are detected
- [ ] Alert is stored
- [ ] Metrics are returned

## Frontend Testing

### Component Testing

#### AlertCard Component
- [ ] Parses alert message correctly
- [ ] Displays company symbol
- [ ] Displays impact level with correct color
- [ ] Displays sentiment indicator
- [ ] Displays timestamp
- [ ] Displays news title
- [ ] Handles unparseable messages gracefully
- [ ] Responsive on mobile

#### Dashboard Page
- [ ] Loads without errors
- [ ] Fetches alerts on mount
- [ ] Auto-refreshes every 10 seconds
- [ ] Groups alerts by impact level
- [ ] Shows high-impact section
- [ ] Shows medium-impact section
- [ ] Shows low-impact section (max 10, +X more)
- [ ] Shows error state on fetch failure
- [ ] Shows loading state on first load
- [ ] Shows empty state when no alerts
- [ ] Displays total alert count

### API Integration
- [ ] Correctly fetches from `/alerts` endpoint
- [ ] Handles pagination response format
- [ ] Handles legacy response format (fallback)
- [ ] Displays data from API
- [ ] Handles fetch errors
- [ ] Displays network error message
- [ ] Continues to retry on error

### UI/UX Testing

#### Visual Design
- [ ] Header is clear and prominent
- [ ] Alert sections are visually separated
- [ ] Color coding is intuitive (red=high, yellow=medium, green=low)
- [ ] Fonts are readable
- [ ] Spacing is consistent
- [ ] Cards have hover effects
- [ ] Status indicator (pulse dot) is visible

#### Responsiveness
- [ ] Mobile layout (< 640px)
- [ ] Tablet layout (640px - 1024px)
- [ ] Desktop layout (> 1024px)
- [ ] Touch targets are 44px+ minimum
- [ ] No horizontal scrolling on mobile
- [ ] Images/icons scale appropriately
- [ ] Timestamps are readable on mobile

#### Accessibility
- [ ] Semantic HTML used (`<article>`, `<time>`, etc.)
- [ ] Proper heading hierarchy
- [ ] `aria-live="polite"` on status updates
- [ ] Color not the only indicator (icons used too)
- [ ] Sufficient color contrast
- [ ] Keyboard navigation works
- [ ] Screen reader compatible

## Load & Performance Testing

### Backend Performance
- [ ] Process 100 alerts/second without errors
- [ ] Response time < 100ms for watchlist query
- [ ] Response time < 50ms for dedup check
- [ ] Response time < 200ms for /alerts endpoint
- [ ] No memory leaks after processing 10k alerts
- [ ] CPU usage reasonable

### Frontend Performance
- [ ] Page loads in < 2 seconds
- [ ] First paint < 1 second
- [ ] Interactive < 3 seconds
- [ ] Lighthouse score > 85
- [ ] No layout thrashing on re-renders
- [ ] No unnecessary re-renders
- [ ] CSS animations run at 60 FPS

### Database Performance
- [ ] Queries use indexes
- [ ] No full table scans
- [ ] Pagination works at scale (10k+ alerts)
- [ ] Dedup check completes in < 50ms
- [ ] Count query completes in < 100ms

## Edge Cases

### Backend Edge Cases
- [ ] Handles company name with spaces
- [ ] Handles empty news content
- [ ] Handles null values in event
- [ ] Handles duplicate alerts (second insert skipped)
- [ ] Handles missing watchlist users
- [ ] Handles database connection failure
- [ ] Handles special characters in message
- [ ] Handles very long titles (100+ chars)

### Frontend Edge Cases
- [ ] Handles empty alerts array
- [ ] Handles API returning legacy format
- [ ] Handles unparseable alert messages
- [ ] Handles missing created_at timestamp
- [ ] Handles network timeout (shows error)
- [ ] Handles API returning null
- [ ] Handles rapid endpoint changes
- [ ] Handles very large alert count (1000+)

### Deduplication Edge Cases
- [ ] Same user + same stock + same message = duplicate
- [ ] Same user + same stock + different message = not duplicate
- [ ] Different user + same stock + same message = not duplicate
- [ ] Case sensitivity in message matching
- [ ] Whitespace in message matching
- [ ] Special characters in message matching

## Data Validation

### Message Format Validation
- [ ] Message starts with emoji (🔴/🟡/🟢)
- [ ] Message contains "High/Medium/Low"
- [ ] Message contains "POSITIVE/NEGATIVE/NEUTRAL"
- [ ] Message contains " → "
- [ ] Message contains company name
- [ ] Message contains original title
- [ ] Message is parseable by frontend regex

### Database Validation
- [ ] alerts table has correct schema
- [ ] watchlist table has correct schema
- [ ] Indexes exist and are being used
- [ ] Constraints are enforced
- [ ] Timestamps are in UTC
- [ ] No orphaned records (user_id referential integrity)

## Monitoring & Logging

### Log Messages
- [ ] 📋 Processing started message appears
- [ ] ✅ Success messages appear
- [ ] ❌ Error messages appear with details
- [ ] ⏭️ Duplicate skip message appears
- [ ] 📌 Insert confirmation appears
- [ ] 📊 Summary metrics appear
- [ ] Logs are timestamped
- [ ] Log levels appropriate (info/warning/error)

### Error Handling
- [ ] Database errors logged with context
- [ ] API errors logged with status code
- [ ] Frontend errors logged to console
- [ ] No sensitive data in logs
- [ ] Error messages are user-friendly
- [ ] Stack traces included in logs

## Deployment

### Environment Check
- [ ] All environment variables set
- [ ] No hardcoded credentials
- [ ] SSL/TLS configured
- [ ] CORS properly configured
- [ ] Rate limiting configured
- [ ] Error tracking configured (Sentry, etc.)

### Pre-Launch
- [ ] Database backups configured
- [ ] Monitoring/alerting configured
- [ ] Log aggregation configured
- [ ] Error reporting configured
- [ ] Performance monitoring configured
- [ ] Capacity planning completed

### Launch
- [ ] Deploy backend
- [ ] Verify backend health check
- [ ] Deploy frontend
- [ ] Verify frontend loads
- [ ] Test alert flow end-to-end
- [ ] Monitor for errors/warnings
- [ ] Check logs for unexpected issues

### Post-Launch Validation
- [ ] Users can view alerts
- [ ] Alerts are being generated
- [ ] No spike in error rates
- [ ] No performance degradation
- [ ] Database connection healthy
- [ ] All services responding

## Documentation

- [ ] README.md updated with setup instructions
- [ ] API documentation current
- [ ] Environment variables documented
- [ ] Database schema documented
- [ ] Deployment guide created
- [ ] Troubleshooting guide created
- [ ] Code comments clear and helpful
- [ ] TypeScript types fully typed

## Sign-Off Checklist

### Development Team
- [ ] Code review completed
- [ ] All tests passing
- [ ] No outstanding bugs
- [ ] Performance acceptable
- [ ] Security review completed

### QA Team
- [ ] All test cases passed
- [ ] No critical issues
- [ ] Edge cases verified
- [ ] Accessibility checked
- [ ] Browser compatibility verified

### Product Team
- [ ] Requirements met
- [ ] UI/UX acceptable
- [ ] Performance acceptable
- [ ] Data quality good
- [ ] Ready for production

### Operations Team
- [ ] Deployment plan reviewed
- [ ] Rollback plan ready
- [ ] Monitoring configured
- [ ] Runbooks created
- [ ] On-call support ready

## Post-Deployment

- [ ] Monitor error rates
- [ ] Monitor performance metrics
- [ ] Monitor database query performance
- [ ] Gather user feedback
- [ ] Track alert accuracy
- [ ] Analyze false positive rates
- [ ] Plan optimizations for next sprint

---

**Status**: Ready for deployment ✅
**Last Updated**: 2024-01-15
**Prepared By**: SignalStreet Team
