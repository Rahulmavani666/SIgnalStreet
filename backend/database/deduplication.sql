-- SignalStreet Alert Deduplication Schema

-- ============================================================================
-- STEP 1: ADD UNIQUE CONSTRAINT TO PREVENT DUPLICATES AT DATABASE LEVEL
-- ============================================================================
-- This ensures that the same alert for the same user/stock/event can never
-- be inserted twice, even if the application tries to insert it.

-- Option A: Simple constraint on stock_symbol + event_title (RECOMMENDED)
-- This prevents: "Same user watches stock X, same news event appears"
ALTER TABLE alerts
ADD CONSTRAINT unique_user_stock_title 
UNIQUE (user_id, stock_symbol, event_title);

-- Option B: Alternative - use hashed title for cases with very long titles
-- ALTER TABLE alerts
-- ADD CONSTRAINT unique_user_stock_title_hash 
-- UNIQUE (user_id, stock_symbol, event_title_hash);

-- ============================================================================
-- STEP 2: ADD INDEXES FOR DEDUPLICATION QUERY PERFORMANCE
-- ============================================================================
-- These indexes ensure the deduplication check is fast (< 10ms)

-- Index for checking if alert exists before inserting
CREATE INDEX IF NOT EXISTS idx_alerts_dedup 
ON alerts(user_id, stock_symbol, event_title);

-- Index for watchlist matching (for the alert processing query)
CREATE INDEX IF NOT EXISTS idx_watchlist_stock 
ON watchlist(stock_symbol);

-- Index for ordering/fetching recent alerts
CREATE INDEX IF NOT EXISTS idx_alerts_created_desc 
ON alerts(created_at DESC);

-- ============================================================================
-- STEP 3: SCHEMA MIGRATION - ADD NEW COLUMNS IF NEEDED
-- ============================================================================
-- If your alerts table doesn't have event_title yet, add it:

-- Add event_title column (raw event title, not formatted message)
ALTER TABLE alerts 
ADD COLUMN IF NOT EXISTS event_title TEXT;

-- Make it NOT NULL and set a default for existing rows
-- ALTER TABLE alerts 
-- ALTER COLUMN event_title SET NOT NULL;

-- Add event_title_hash for advanced deduplication (optional)
-- Useful if event_title can be > 255 chars
-- ALTER TABLE alerts 
-- ADD COLUMN IF NOT EXISTS event_title_hash TEXT;

-- ============================================================================
-- STEP 4: SCHEMA REFERENCE - Complete alerts table structure
-- ============================================================================
-- CREATE TABLE alerts (
--   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   user_id UUID NOT NULL,
--   stock_symbol TEXT NOT NULL,
--   event_title TEXT NOT NULL,          -- Raw title for deduplication
--   message TEXT NOT NULL,               -- Formatted smart message
--   created_at TIMESTAMP DEFAULT NOW(),
--   updated_at TIMESTAMP DEFAULT NOW(),
--   CONSTRAINT unique_user_stock_title UNIQUE (user_id, stock_symbol, event_title)
-- );

-- ============================================================================
-- STEP 5: TEST QUERIES
-- ============================================================================

-- Test 1: Check if alert exists before insert
SELECT EXISTS (
  SELECT 1 FROM alerts
  WHERE user_id = 'user-123'
  AND stock_symbol = 'AAPL'
  AND event_title = 'Apple beats Q3 earnings'
  LIMIT 1
) as alert_exists;

-- Test 2: Get deduplication count (for metrics)
SELECT COUNT(*) as duplicate_attempts
FROM alerts
WHERE stock_symbol = 'AAPL'
AND event_title = 'Apple beats Q3 earnings';

-- Test 3: Find all alerts for a user/stock combination
SELECT id, event_title, message, created_at
FROM alerts
WHERE user_id = 'user-123'
AND stock_symbol = 'AAPL'
ORDER BY created_at DESC;

-- Test 4: View duplicate prevention in action
-- Try inserting same alert twice (second will fail gracefully with 23505 error)
INSERT INTO alerts (user_id, stock_symbol, event_title, message)
VALUES (
  'user-123',
  'AAPL',
  'Apple beats Q3 earnings',
  '🔴 High | NEGATIVE → Apple: Earnings beat expectations'
)
ON CONFLICT (user_id, stock_symbol, event_title) 
DO NOTHING;  -- Silently ignore duplicates

-- ============================================================================
-- STEP 6: CLEANUP & DEDUPLICATION FOR EXISTING DATA
-- ============================================================================
-- If you already have duplicates, remove them:

-- Find duplicate alerts
SELECT user_id, stock_symbol, event_title, COUNT(*) as count
FROM alerts
GROUP BY user_id, stock_symbol, event_title
HAVING COUNT(*) > 1
ORDER BY count DESC;

-- Remove duplicates, keeping only the earliest (first alert)
DELETE FROM alerts a
WHERE a.id NOT IN (
  SELECT MIN(id) FROM alerts
  GROUP BY user_id, stock_symbol, event_title
);

-- Verify deduplication worked
SELECT user_id, stock_symbol, event_title, COUNT(*) as count
FROM alerts
GROUP BY user_id, stock_symbol, event_title
HAVING COUNT(*) > 1;
-- Should return 0 rows

-- ============================================================================
-- STEP 7: PERFORMANCE VERIFICATION
-- ============================================================================

-- Check if indexes are being used
EXPLAIN ANALYZE
SELECT EXISTS (
  SELECT 1 FROM alerts
  WHERE user_id = 'user-123'
  AND stock_symbol = 'AAPL'
  AND event_title = 'Apple beats Q3 earnings'
  LIMIT 1
);

-- Check constraint is in place
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'alerts'
AND constraint_type = 'UNIQUE';

-- ============================================================================
-- MIGRATION SUMMARY
-- ============================================================================
-- 1. Add event_title column to alerts table
-- 2. Backfill event_title from formatted message (extract after "→")
-- 3. Create unique constraint on (user_id, stock_symbol, event_title)
-- 4. Create indexes on dedup columns
-- 5. Test with ON CONFLICT clauses
-- 6. Update backend code to use event_title for deduplication
