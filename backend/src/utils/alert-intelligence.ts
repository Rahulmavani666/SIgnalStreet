export type Sentiment = 'positive' | 'negative' | 'neutral';
export type ImpactLevel = 'High' | 'Medium' | 'Low';

export type ImpactAnalysis = {
  sentiment: Sentiment;
  score: number;
  level: ImpactLevel;
  icon: '🔴' | '🟡' | '🟢';
};

// Positive sentiment keywords
const POSITIVE_KEYWORDS = [
  'beat',
  'beats',
  'growth',
  'gain',
  'gains',
  'profit',
  'profits',
  'record',
  'surge',
  'surges',
  'upgrade',
  'wins',
  'success',
  'bullish',
  'rally',
  'outperform',
];

// Negative sentiment keywords
const NEGATIVE_KEYWORDS = [
  'crash',
  'cut',
  'decline',
  'drop',
  'drops',
  'fall',
  'falls',
  'fraud',
  'investigation',
  'lawsuit',
  'loss',
  'miss',
  'plunge',
  'recall',
  'war',
  'downturn',
  'bearish',
  'weakness',
  'underperform',
];

// High impact event keywords (often move markets significantly)
const HIGH_IMPACT_KEYWORDS = [
  'acquisition',
  'bankruptcy',
  'billion',
  'earnings',
  'forecast',
  'guidance',
  'merger',
  'sec',
  'war',
  'ipo',
  'delisting',
  'scandal',
  'ceo',
  'executive',
];

// Medium impact event keywords
const MEDIUM_IMPACT_KEYWORDS = [
  'analyst',
  'contract',
  'deal',
  'launch',
  'partnership',
  'product',
  'upgrade',
  'downgrade',
  'patent',
  'settlement',
];

/**
 * Count keyword matches in text (case-insensitive, word-boundary aware)
 */
function countMatches(text: string, keywords: string[]): number {
  const normalizedText = text.toLowerCase();
  return keywords.filter((keyword) => {
    // Simple word boundary check - ensure keyword is surrounded by non-word characters
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    return regex.test(normalizedText);
  }).length;
}

/**
 * Analyze sentiment from text using keyword-based approach
 */
export function analyzeSentiment(text: string): Sentiment {
  const positiveScore = countMatches(text, POSITIVE_KEYWORDS);
  const negativeScore = countMatches(text, NEGATIVE_KEYWORDS);

  if (positiveScore > negativeScore) return 'positive';
  if (negativeScore > positiveScore) return 'negative';
  return 'neutral';
}

/**
 * Analyze impact level and assign a score
 */
export function analyzeImpact(text: string): ImpactAnalysis {
  const sentiment = analyzeSentiment(text);

  // Base score
  let score = 1;

  // Add points for high-impact keywords (weighted double)
  score += countMatches(text, HIGH_IMPACT_KEYWORDS) * 2;

  // Add points for medium-impact keywords
  score += countMatches(text, MEDIUM_IMPACT_KEYWORDS);

  // Boost score if sentiment is strong (not neutral)
  if (sentiment !== 'neutral') {
    score += 1;
  }

  // Determine impact level and icon based on score
  if (score >= 5) {
    return { sentiment, score, level: 'High', icon: '🔴' };
  }

  if (score >= 3) {
    return { sentiment, score, level: 'Medium', icon: '🟡' };
  }

  return { sentiment, score, level: 'Low', icon: '🟢' };
}

/**
 * Format alert message with impact level, sentiment, and company info
 * Format: "🔴 High | NEGATIVE → Company: Title"
 */
export function formatSmartAlert(
  company: string,
  title: string,
  context = title,
): string {
  const analysis = analyzeImpact(`${company} ${context}`);
  const sentimentLabel = analysis.sentiment.toUpperCase();
  return `${analysis.icon} ${analysis.level} | ${sentimentLabel} → ${company}: ${title}`;
}

/**
 * Extract impact data from formatted alert message
 */
export function parseAlertMessage(message: string): {
  icon: string;
  level: ImpactLevel;
  sentiment: Sentiment;
  company: string;
  title: string;
} | null {
  // Format: "🔴 High | NEGATIVE → Company: Title"
  const regex = /^([🔴🟡🟢])\s+(High|Medium|Low)\s+\|\s+(POSITIVE|NEGATIVE|NEUTRAL)\s+→\s+([^:]+):\s+(.+)$/;
  const match = message.match(regex);

  if (!match) {
    return null;
  }

  const [, icon, level, sentiment, company, title] = match;
  return {
    icon,
    level: level as ImpactLevel,
    sentiment: sentiment.toLowerCase() as Sentiment,
    company: company.trim(),
    title: title.trim(),
  };
}
