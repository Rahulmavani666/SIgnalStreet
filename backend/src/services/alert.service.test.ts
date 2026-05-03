/**
 * SignalStreet Deduplication Testing Utilities
 * 
 * Run these tests to verify the deduplication system works correctly.
 * Can be integrated into Jest, or run manually with npm scripts.
 */

import { processAlerts, ProcessAlertsResult } from './alert.service';
import { supabase } from '../database/supabase';

/**
 * TEST 1: Same event processed twice should only insert once
 * Tests: Basic deduplication with repeated events
 */
export async function testDuplicateBlocking(): Promise<{
  passed: boolean;
  message: string;
  result1: ProcessAlertsResult;
  result2: ProcessAlertsResult;
}> {
  console.log('\n🧪 TEST 1: Duplicate Blocking');
  console.log('─'.repeat(50));

  const event = {
    company: 'AAPL',
    title: 'Apple beats Q3 earnings expectations',
    content: 'Apple reported record-breaking Q3 results with strong guidance',
  };

  // First process
  console.log('Processing event first time...');
  const result1 = await processAlerts(event);
  console.log('Result 1:', result1);

  // Wait a moment
  await new Promise(resolve => setTimeout(resolve, 100));

  // Second process (should be blocked)
  console.log('Processing same event second time...');
  const result2 = await processAlerts(event);
  console.log('Result 2:', result2);

  // Validate
  const passed =
    result1.insertedAlerts > 0 &&
    result2.duplicateAlerts > 0 &&
    result2.insertedAlerts === 0;

  return {
    passed,
    message: passed
      ? '✅ PASS: Duplicates blocked correctly'
      : '❌ FAIL: Duplicates were not prevented',
    result1,
    result2,
  };
}

/**
 * TEST 2: Different events for same stock should both insert
 * Tests: Distinguishing between different events
 */
export async function testDifferentEventsAllowed(): Promise<{
  passed: boolean;
  message: string;
  result1: ProcessAlertsResult;
  result2: ProcessAlertsResult;
}> {
  console.log('\n🧪 TEST 2: Different Events Allowed');
  console.log('─'.repeat(50));

  const event1 = {
    company: 'AAPL',
    title: 'Apple beats Q3 earnings',
    content: 'Strong quarterly results...',
  };

  const event2 = {
    company: 'AAPL',
    title: 'Apple announces new iPhone',  // Different event
    content: 'New product announcement...',
  };

  console.log('Processing first event (earnings)...');
  const result1 = await processAlerts(event1);
  console.log('Result 1:', result1);

  console.log('Processing second event (new product)...');
  const result2 = await processAlerts(event2);
  console.log('Result 2:', result2);

  // Validate - both should have insertions (different events)
  const passed =
    result1.insertedAlerts > 0 &&
    result2.insertedAlerts > 0;

  return {
    passed,
    message: passed
      ? '✅ PASS: Different events both inserted'
      : '❌ FAIL: Different events were incorrectly deduplicated',
    result1,
    result2,
  };
}

/**
 * TEST 3: Content variations should not cause duplicates
 * Tests: Stability against formatting/content changes
 */
export async function testContentVariationTolerance(): Promise<{
  passed: boolean;
  message: string;
  result1: ProcessAlertsResult;
  result2: ProcessAlertsResult;
}> {
  console.log('\n🧪 TEST 3: Content Variation Tolerance');
  console.log('─'.repeat(50));

  // Same title, different content
  const event1 = {
    company: 'AAPL',
    title: 'Apple reports record earnings',
    content: 'Apple reported Q3 earnings...',
  };

  const event2 = {
    company: 'AAPL',
    title: 'Apple reports record earnings',  // Same title
    content: 'Apple reported Q3 earnings... with additional details here.',  // Different content
  };

  console.log('Processing event with original content...');
  const result1 = await processAlerts(event1);
  console.log('Result 1:', result1);

  console.log('Processing same event with extended content...');
  const result2 = await processAlerts(event2);
  console.log('Result 2:', result2);

  // Validate - second should be blocked (same title)
  const passed =
    result1.insertedAlerts > 0 &&
    result2.duplicateAlerts > 0 &&
    result2.insertedAlerts === 0;

  return {
    passed,
    message: passed
      ? '✅ PASS: Content variations handled correctly'
      : '❌ FAIL: Content variations caused problems',
    result1,
    result2,
  };
}

/**
 * TEST 4: Database constraints catch race conditions
 * Tests: Constraint violation error handling (code 23505)
 */
export async function testConstraintViolationHandling(): Promise<{
  passed: boolean;
  message: string;
  errors: string[];
}> {
  console.log('\n🧪 TEST 4: Constraint Violation Handling');
  console.log('─'.repeat(50));

  // Try to trigger a race condition
  const event = {
    company: 'TSLA',
    title: 'Tesla stock surge on earnings',
    content: 'Strong results drive stock higher',
  };

  console.log('Simulating concurrent inserts...');
  const errors: string[] = [];

  try {
    // Process same event in parallel (simulates race condition)
    const results = await Promise.all([
      processAlerts(event),
      processAlerts(event),
    ]);

    console.log('Parallel results:', results);

    // Validate - should not crash, should handle gracefully
    const totalInserted = results.reduce((sum, r) => sum + r.insertedAlerts, 0);
    const totalDuplicates = results.reduce((sum, r) => sum + r.duplicateAlerts, 0);

    // With constraint, at least one should be caught
    const passed = totalDuplicates > 0 && totalInserted <= 50;

    return {
      passed,
      message: passed
        ? '✅ PASS: Race condition handled by constraint'
        : '❌ FAIL: Race condition not properly handled',
      errors,
    };
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
    return {
      passed: false,
      message: '❌ FAIL: Exception thrown during constraint test',
      errors,
    };
  }
}

/**
 * TEST 5: Database verification - check for actual duplicates
 * Tests: Direct database validation
 */
export async function testDatabaseIntegrity(): Promise<{
  passed: boolean;
  message: string;
  duplicateCount: number;
  duplicates: Array<{
    user_id: string;
    stock_symbol: string;
    event_title: string;
    count: number;
  }>;
}> {
  console.log('\n🧪 TEST 5: Database Integrity');
  console.log('─'.repeat(50));

  try {
    // Query for actual duplicates in database
    const { data, error } = await supabase
      .from('alerts')
      .select('user_id, stock_symbol, event_title')
      .order('user_id')
      .order('stock_symbol')
      .order('event_title');

    if (error) {
      return {
        passed: false,
        message: `❌ FAIL: Database query failed - ${error.message}`,
        duplicateCount: 0,
        duplicates: [],
      };
    }

    // Check for duplicates manually
    const seen = new Set<string>();
    const duplicates: { [key: string]: number } = {};
    let foundDuplicates = 0;

    for (const alert of data || []) {
      const key = `${alert.user_id}|${alert.stock_symbol}|${alert.event_title}`;
      if (seen.has(key)) {
        duplicates[key] = (duplicates[key] || 1) + 1;
        foundDuplicates++;
      } else {
        seen.add(key);
      }
    }

    const dupList = Object.entries(duplicates).map(([key, count]) => {
      const [user_id, stock_symbol, event_title] = key.split('|');
      return { user_id, stock_symbol, event_title, count };
    });

    const passed = foundDuplicates === 0;

    console.log(`Found ${data?.length || 0} total alerts`);
    console.log(`Found ${foundDuplicates} duplicate alerts`);

    return {
      passed,
      message: passed
        ? '✅ PASS: No duplicates in database'
        : `❌ FAIL: Found ${foundDuplicates} duplicate alerts`,
      duplicateCount: foundDuplicates,
      duplicates: dupList,
    };
  } catch (err) {
    return {
      passed: false,
      message: `❌ FAIL: ${err instanceof Error ? err.message : String(err)}`,
      duplicateCount: 0,
      duplicates: [],
    };
  }
}

/**
 * TEST 6: Index performance verification
 * Tests: Deduplication query performance
 */
export async function testIndexPerformance(): Promise<{
  passed: boolean;
  message: string;
  queryTimeMs: number;
}> {
  console.log('\n🧪 TEST 6: Index Performance');
  console.log('─'.repeat(50));

  try {
    const startTime = performance.now();

    // Run a deduplication query
    const { data, error } = await supabase
      .from('alerts')
      .select('id', { count: 'exact', head: true })
      .eq('stock_symbol', 'AAPL')
      .limit(1);

    const endTime = performance.now();
    const queryTimeMs = endTime - startTime;

    if (error) {
      return {
        passed: false,
        message: `❌ FAIL: Query failed - ${error.message}`,
        queryTimeMs: 0,
      };
    }

    // Query should be fast (< 50ms) if index exists
    const passed = queryTimeMs < 50;

    console.log(`Query completed in ${queryTimeMs.toFixed(2)}ms`);
    console.log(`Returned ${data?.length || 0} result(s)`);

    return {
      passed,
      message: passed
        ? `✅ PASS: Query performance good (${queryTimeMs.toFixed(2)}ms)`
        : `⚠️  WARNING: Query slower than expected (${queryTimeMs.toFixed(2)}ms)`,
      queryTimeMs,
    };
  } catch (err) {
    return {
      passed: false,
      message: `❌ FAIL: ${err instanceof Error ? err.message : String(err)}`,
      queryTimeMs: 0,
    };
  }
}

/**
 * Run all deduplication tests
 */
export async function runAllTests(): Promise<void> {
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════════╗');
  console.log('║   SignalStreet Deduplication Test Suite               ║');
  console.log('╚═══════════════════════════════════════════════════════╝');

  const results: Array<{
    name: string;
    passed: boolean;
    message: string;
    [key: string]: unknown;
  }> = [];

  try {
    // Test 1
    const test1 = await testDuplicateBlocking();
    results.push({ name: 'Duplicate Blocking', ...test1 });

    // Test 2
    const test2 = await testDifferentEventsAllowed();
    results.push({ name: 'Different Events', ...test2 });

    // Test 3
    const test3 = await testContentVariationTolerance();
    results.push({ name: 'Content Variation', ...test3 });

    // Test 4
    const test4 = await testConstraintViolationHandling();
    results.push({ name: 'Constraint Handling', ...test4 });

    // Test 5
    const test5 = await testDatabaseIntegrity();
    results.push({ name: 'Database Integrity', ...test5 });

    // Test 6
    const test6 = await testIndexPerformance();
    results.push({ name: 'Index Performance', ...test6 });
  } catch (err) {
    console.error('Fatal error in test suite:', err);
    return;
  }

  // Summary
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════════╗');
  console.log('║   Test Summary                                        ║');
  console.log('╚═══════════════════════════════════════════════════════╝');

  const passed = results.filter(r => r.passed).length;
  const total = results.length;

  for (const result of results) {
    const icon = result.passed ? '✅' : '❌';
    console.log(`${icon} ${result.name}: ${result.message}`);
  }

  console.log('\n');
  console.log(`Tests Passed: ${passed}/${total}`);

  if (passed === total) {
    console.log('🎉 All tests passed! Deduplication system is working correctly.');
  } else {
    console.log(`⚠️  ${total - passed} test(s) failed. Review the output above.`);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}
