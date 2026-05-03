import { motion, useReducedMotion } from "framer-motion";

interface FooterSectionProps {
  isDark: boolean;
}

export default function FooterSection({ isDark }: FooterSectionProps) {
  const reduceMotion = useReducedMotion();
  const border = isDark ? "border-white/[0.08]" : "border-neutral-200/90";

  return (
    <footer
      id="security"
      className={`scroll-mt-28 border-t transition-colors duration-500 ${border} ${isDark ? "bg-[#0c0c0e]" : "bg-[#fafafa]"}`}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-14 sm:px-8 md:flex-row md:items-start md:justify-between md:gap-16">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="max-w-xs"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-900 text-[10px] font-semibold text-white dark:bg-white dark:text-neutral-900">
              SS
            </span>
            <span className="text-sm font-semibold tracking-tight">SignalStreet</span>
          </div>
          <p className={`mt-4 text-sm leading-relaxed ${isDark ? "text-neutral-500" : "text-neutral-600"}`}>
            Stock headlines distilled into alerts — built as a learning stack on NestJS, Supabase, and Next.js.
          </p>
        </motion.div>

        <div className="flex flex-wrap gap-12 text-sm md:gap-16">
          <FooterCol
            title="Product"
            links={[
              { label: "Overview", href: "/landing#product" },
              { label: "Dashboard", href: "/dashboard" },
            ]}
            isDark={isDark}
            reduceMotion={!!reduceMotion}
          />
          <FooterCol
            title="Account"
            links={[
              { label: "Sign in", href: "/auth/login" },
              { label: "Sign up", href: "/auth/signup" },
            ]}
            isDark={isDark}
            reduceMotion={!!reduceMotion}
          />
          <FooterCol
            title="Legal"
            links={[
              { label: "Privacy", href: "#" },
              { label: "Terms", href: "#" },
            ]}
            isDark={isDark}
            reduceMotion={!!reduceMotion}
          />
        </div>
      </div>

      <div className={`border-t ${border}`}>
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:text-neutral-500">
          <p>© {new Date().getFullYear()} SignalStreet</p>
          <p className="text-neutral-400 dark:text-neutral-600">Next.js · NestJS · Supabase</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
  isDark,
  reduceMotion,
}: {
  title: string;
  links: { label: string; href: string }[];
  isDark: boolean;
  reduceMotion: boolean;
}) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <h4 className={`text-xs font-semibold uppercase tracking-wider ${isDark ? "text-neutral-500" : "text-neutral-500"}`}>
        {title}
      </h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <a
              href={link.href}
              className={`transition-colors ${isDark ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-neutral-900"}`}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
