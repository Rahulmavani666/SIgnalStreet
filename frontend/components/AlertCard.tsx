"use client";

export type Alert = {
  id: string;
  user_id: string;
  stock_symbol: string;
  message: string;
  created_at: string;
};

type ParsedAlert = {
  icon: string;
  level: "High" | "Medium" | "Low";
  sentiment: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
  company: string;
  title: string;
};

type AlertCardProps = {
  alert: Alert;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

/**
 * Parse alert message format: "🔴 High | NEGATIVE → Company: Title"
 */
function parseAlertMessage(message: string): ParsedAlert | null {
  const regex =
    /^([🔴🟡🟢])\s+(High|Medium|Low)\s+\|\s+(POSITIVE|NEGATIVE|NEUTRAL)\s+→\s+([^:]+):\s+(.+)$/;
  const match = message.match(regex);

  if (!match) {
    return null;
  }

  const [, icon, level, sentiment, company, title] = match;
  return {
    icon,
    level: level as "High" | "Medium" | "Low",
    sentiment: sentiment as "POSITIVE" | "NEGATIVE" | "NEUTRAL",
    company: company.trim(),
    title: title.trim(),
  };
}

/**
 * Get sentiment badge color
 */
function getSentimentClass(sentiment: string): string {
  switch (sentiment) {
    case "POSITIVE":
      return "sentiment--positive";
    case "NEGATIVE":
      return "sentiment--negative";
    case "NEUTRAL":
      return "sentiment--neutral";
    default:
      return "sentiment--neutral";
  }
}

/**
 * Get impact level color/styling
 */
function getImpactClass(level: string): string {
  switch (level) {
    case "High":
      return "impact--high";
    case "Medium":
      return "impact--medium";
    case "Low":
      return "impact--low";
    default:
      return "impact--low";
  }
}

export function AlertCard({ alert }: AlertCardProps) {
  const createdAt = new Date(alert.created_at);
  const formattedDate = Number.isNaN(createdAt.getTime())
    ? alert.created_at
    : dateFormatter.format(createdAt);

  // Parse the alert message to extract metadata
  const parsed = parseAlertMessage(alert.message);

  if (!parsed) {
    // Fallback for unparseable format
    return (
      <article className="alert-card">
        <div className="alert-card__header">
          <span className="alert-card__symbol">{alert.stock_symbol}</span>
          <time className="alert-card__time" dateTime={alert.created_at}>
            {formattedDate}
          </time>
        </div>
        <p className="alert-card__message">{alert.message}</p>
      </article>
    );
  }

  return (
    <article
      className={`alert-card alert-card--${getImpactClass(parsed.level).split("--")[1]}`}
    >
      <div className="alert-card__header">
        <div className="alert-card__meta">
          <span className="alert-card__icon">{parsed.icon}</span>
          <span className="alert-card__symbol">{parsed.company}</span>
          <span className={`alert-card__level ${getImpactClass(parsed.level)}`}>
            {parsed.level}
          </span>
          <span
            className={`alert-card__sentiment ${getSentimentClass(parsed.sentiment)}`}
          >
            {parsed.sentiment[0]}
          </span>
        </div>
        <time className="alert-card__time" dateTime={alert.created_at}>
          {formattedDate}
        </time>
      </div>
      <p className="alert-card__title">{parsed.title}</p>
    </article>
  );
}
