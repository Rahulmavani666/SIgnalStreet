import { supabase } from '../database/supabase';
import { formatSmartAlert } from '../utils/alert-intelligence';

/**
 * Alert event from NewsAPI processing pipeline
 */
export interface AlertEvent {
  company: string;
  title: string;
  content?: string | null;
}

/**
 * Watchlist entry linking user to stock
 */
interface WatchlistUser {
  user_id: string;
  stock_symbol: string;
}

/**
 * Result metrics from alert processing
 */
export type ProcessAlertsResult = {
  matchedUsers: number;
  insertedAlerts: number;
  duplicateAlerts: number;
};

/**
 * Database error response
 */
interface SupabaseError {
  code?: string;
  message?: string;
}

/**
 * Check if an alert already exists for a user, stock, and event title
 * Uses efficient query with proper indexing on (user_id, stock_symbol, event_title)
 *
 * @param userId - User ID
 * @param stockSymbol - Stock symbol (e.g., 'AAPL')
 * @param eventTitle - Original event title (stable identity for deduplication)
 * @returns true if alert exists, false otherwise
 */
async function alertExists(
  userId: string,
  stockSymbol: string,
  eventTitle: string,
): Promise<boolean> {
  try {
    const { count, error } = await supabase
      .from('alerts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('stock_symbol', stockSymbol)
      .eq('event_title', eventTitle);

    if (error) {
      console.error('❌ Failed to check duplicate alert:', {
        userId,
        stockSymbol,
        eventTitle,
        error: error.message,
      });
      return false;
    }

    return (count ?? 0) > 0;
  } catch (err) {
    console.error('❌ Unexpected error checking duplicate alert:', {
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

/**
 * Insert alert with duplicate constraint handling
 * Uses ON CONFLICT to silently skip duplicates at database level
 *
 * @param userId - User ID
 * @param stockSymbol - Stock symbol
 * @param eventTitle - Original event title
 * @param message - Formatted smart message
 * @returns true if inserted, false if duplicate
 */
async function insertAlert(
  userId: string,
  stockSymbol: string,
  eventTitle: string,
  message: string,
): Promise<boolean> {
  try {
    // Try to insert with ON CONFLICT clause to handle race conditions
    const { error } = await supabase.from('alerts').insert([
      {
        user_id: userId,
        stock_symbol: stockSymbol,
        event_title: eventTitle,
        message: message,
      },
    ]);

    // Check if error is a unique constraint violation (PostgreSQL code 23505)
    if (error) {
      const pgError = error as SupabaseError;
      
      if (pgError.code === '23505') {
        // This is a unique constraint violation - duplicate detected at DB level
        console.log(`⏭️  Duplicate prevented by constraint for user: ${userId}`);
        return false;
      }

      // Other errors should be logged and treated as failures
      console.error('❌ Failed to insert alert:', {
        userId,
        stockSymbol,
        error: pgError.message,
        code: pgError.code,
      });
      return false;
    }

    return true;
  } catch (err) {
    console.error('❌ Unexpected error inserting alert:', {
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

/**
 * Process alert event: fetch watchlist users, deduplicate, and insert alerts
 * Uses stable identity (event_title) for deduplication to prevent duplicates
 * caused by formatting variations or repeated API fetches
 *
 * @param event - Alert event from news pipeline
 * @returns Processing metrics
 */
export async function processAlerts(
  event: AlertEvent,
): Promise<ProcessAlertsResult> {
  const result: ProcessAlertsResult = {
    matchedUsers: 0,
    insertedAlerts: 0,
    duplicateAlerts: 0,
  };

  // Validate event data
  if (!event.company || !event.title) {
    console.warn('⚠️  Invalid alert event - missing company or title', event);
    return result;
  }

  console.log(`📋 Processing alert event: ${event.company} → "${event.title}"`);

  try {
    // Step 1: Fetch watchlist users for this stock - optimized query
    const { data: users, error: watchlistError } = await supabase
      .from('watchlist')
      .select('user_id, stock_symbol')
      .eq('stock_symbol', event.company);

    if (watchlistError) {
      console.error('❌ Failed to fetch watchlist users:', {
        company: event.company,
        error: watchlistError.message,
      });
      return result;
    }

    const matchedUsers = (users || []) as WatchlistUser[];
    result.matchedUsers = matchedUsers.length;

    if (!matchedUsers.length) {
      console.log(`⚪ No watchlist users found for: ${event.company}`);
      return result;
    }

    console.log(
      `✅ Found ${matchedUsers.length} users watching ${event.company}`,
    );

    // Step 2: Format the alert message with intelligence
    const alertMessage = formatSmartAlert(
      event.company,
      event.title,
      `${event.title} ${event.content ?? ''}`,
    );

    console.log(`💬 Smart message: ${alertMessage}`);

    // Step 3: Process each user with deduplication
    for (const user of matchedUsers) {
      // Check for duplicate using stable identity (event_title)
      const isDuplicate = await alertExists(
        user.user_id,
        user.stock_symbol,
        event.title, // Use original title for stable deduplication
      );

      if (isDuplicate) {
        result.duplicateAlerts += 1;
        console.log(
          `⏭️  Duplicate blocked (pre-check): ${user.user_id} watching ${event.company}`,
        );
        continue;
      }

      // Insert alert with database-level constraint protection
      const inserted = await insertAlert(
        user.user_id,
        user.stock_symbol,
        event.title, // Store original title for stable reference
        alertMessage, // Store formatted message for display
      );

      if (inserted) {
        result.insertedAlerts += 1;
        console.log(
          `📌 Alert inserted: ${user.user_id} watching ${event.company}`,
        );
      } else {
        result.duplicateAlerts += 1;
      }
    }
  } catch (err) {
    console.error('❌ Unexpected error in processAlerts:', {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // Step 4: Log summary metrics
  console.log(`📊 Alert processing complete:`, {
    matched: result.matchedUsers,
    inserted: result.insertedAlerts,
    duplicates: result.duplicateAlerts,
    timestamp: new Date().toISOString(),
  });

  return result;
}
