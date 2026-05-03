import { motion, useReducedMotion } from "framer-motion";

interface FeatureSectionProps {
  isDark: boolean;
}

const features = [
  {
    title: "Normalized identity",
    description:
      "Headlines are trimmed and lowercased before they hit Postgres, so formatting noise doesn’t spawn new rows.",
    icon: NormalizeIcon,
  },
  {
    title: "One story, one alert",
    description:
      "A unique constraint on symbol + title stops repeat fetches from flooding your dashboard.",
    icon: LayersIcon,
  },
  {
    title: "Impact + sentiment",
    description:
      "Each item is labeled for quick scanning — you see what moved, not a wall of identical text.",
    icon: SignalIcon,
  },
  {
    title: "Watchlist-native",
    description:
      "Processing only runs for symbols people actually track, so you’re not paying attention to noise tickers.",
    icon: TargetIcon,
  },
] as const;

export default function FeatureSection({ isDark }: FeatureSectionProps) {
  const reduceMotion = useReducedMotion();
  const border = isDark ? "border-white/[0.08]" : "border-neutral-200/90";
  const cardBg = isDark ? "bg-[#121214]" : "bg-white";

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45 }}
        className="max-w-2xl"
      >
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What we actually built</h2>
        <p className={`mt-3 text-[15px] leading-relaxed ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
          This is an MVP pipeline: news in, deduplicated alerts out. The UI stays quiet on purpose.
        </p>
      </motion.div>

      <motion.ul
        className="mt-12 grid gap-4 sm:grid-cols-2"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={{
          visible: {
            transition: { staggerChildren: reduceMotion ? 0 : 0.06 },
          },
        }}
      >
        {features.map((feature) => (
          <motion.li
            key={feature.title}
            variants={{
              hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            className={`flex gap-4 rounded-2xl border p-6 ${border} ${cardBg}`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDark ? "bg-white/[0.06] text-neutral-200" : "bg-neutral-100 text-neutral-700"
              }`}
            >
              <feature.icon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold tracking-tight">{feature.title}</h3>
              <p
                className={`mt-2 text-sm leading-relaxed ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
              >
                {feature.description}
              </p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}

function NormalizeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" d="M4 8h16M4 12h12M4 16h16" />
    </svg>
  );
}

function LayersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m21 16.5-9 4.5-9-4.5m18 0v-9l-9 4.5-9-4.5v9m18 0L12 21l-9-4.5m9-13.5 9 4.5L12 12 3 7.5 12 3l9 4.5Z"
      />
    </svg>
  );
}

function SignalIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 18v-7m3 10v-13m3 13v-9m3 10V6m3 13v-17M6 18v-4" />
    </svg>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
