"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Link as LinkIcon,
  Copy,
  ChartBar,
  Trash,
  ArrowRight,
  Check,
} from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useUrlHistory } from "@/lib/hooks/useUrlHistory";

interface UrlItem {
  id: number;
  shortCode: string;
  originalUrl: string;
  title: string | null;
  createdAt: number;
  totalClicks: number;
}

function formatDate(ts: number) {
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function HomePage() {
  const reduce = useReducedMotion();
  const {
    history: urlHistory,
    addHistoryItem,
    removeHistoryItem,
  } = useUrlHistory();
  const [displayedUrls, setDisplayedUrls] = useState<UrlItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ originalUrl: "", alias: "", title: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const fetchUrls = useCallback(async () => {
    if (urlHistory.length === 0) {
      setDisplayedUrls([]);
      setLoading(false);
      return;
    }
    try {
      const codes = urlHistory.map((item) => item.shortCode).join(",");
      const res = await fetch(`/api/urls?codes=${codes}`);
      const data = await res.json();
      setDisplayedUrls(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, [urlHistory]);

  useEffect(() => {
    fetchUrls();
  }, [fetchUrls, urlHistory]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: form.originalUrl,
          alias: form.alias || undefined,
          title: form.title || undefined,
        }),
      });
      if (res.status === 409) {
        setError("Alias already taken. Try another.");
        return;
      }
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to create URL.");
        return;
      }
      const data = await res.json();
      addHistoryItem(form.originalUrl, data.shortCode);
      setForm({ originalUrl: "", alias: "", title: "" });
    } finally {
      setSubmitting(false);
    }
  }

  function handleDelete(shortCode: string) {
    if (!confirm("Remove this link from your history?")) return;
    removeHistoryItem(shortCode);
  }

  function handleCopy(shortCode: string) {
    const shortUrl = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(shortUrl);
    setCopied(shortCode);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div
      ref={containerRef}
      className="h-[100dvh] w-full flex flex-col md:flex-row overflow-hidden bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-200 dark:selection:bg-white/20"
    >
      {/* LEFT COLUMN: Hero & Form */}
      <main className="w-full md:w-[45%] lg:w-[40%] flex flex-col bg-zinc-50 dark:bg-zinc-900 border-r border-zinc-200 dark:border-white/5 z-10 h-full relative">
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at top left, rgba(120,119,198,0.05), transparent 40%)",
          }}
        ></div>

        <div className="relative z-10 p-6 md:p-10 lg:p-12 flex flex-col h-full overflow-y-auto">
          <header className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-zinc-900 dark:bg-white rounded-sm" />
                <span className="font-mono text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
                  u-shot
                </span>
              </div>
              <ThemeToggle />
            </div>
            <h1 className="text-3xl md:text-5xl tracking-tighter leading-[1.1] mb-5 font-bold text-zinc-950 dark:text-white">
              Precise link
              <br />
              shortening.
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-[40ch] text-sm md:text-base">
              Generate concise URLs with real-time insight into traffic,
              geography, and device usage.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex-1 w-full max-w-sm">
            <div className="space-y-6">
              <div className="group">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Target URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <LinkIcon
                      size={18}
                      className="text-zinc-500 dark:text-zinc-500 group-focus-within:text-zinc-900 dark:group-focus-within:text-white transition-colors"
                      weight="bold"
                    />
                  </div>
                  <input
                    type="url"
                    required
                    value={form.originalUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, originalUrl: e.target.value }))
                    }
                    placeholder="https://example.com/very/long/url"
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl pl-10 pr-4 py-3.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/20 placeholder:text-zinc-500 dark:placeholder:text-zinc-500 transition-all shadow-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="group">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Alias
                  </label>
                  <input
                    type="text"
                    value={form.alias}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, alias: e.target.value }))
                    }
                    placeholder="optional"
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all shadow-sm"
                  />
                </div>
                <div className="group">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="optional"
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all shadow-sm"
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                {error && (
                  <motion.p
                    initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0, marginTop: 0 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto", marginTop: 8 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
                    className="text-red-500 text-xs font-medium bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-md border border-red-100 dark:border-red-900/30"
                  >
                    {typeof error === "object" ? JSON.stringify(error) : error}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-zinc-900 dark:bg-white text-white dark:text-black py-3.5 text-sm font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-all active:scale-[0.98] flex items-center justify-center gap-2 rounded-xl shadow-md"
                >
                  {submitting ? "Generating..." : "Create Short Link"}
                  {!submitting && <ArrowRight size={16} weight="bold" />}
                </button>
              </div>
            </div>
          </form>

          <footer className="mt-auto pt-8 flex items-center justify-between text-xs font-medium text-zinc-400 dark:text-zinc-600">
            <span>© 2026 RaffaelAldrichS</span>
            <a
              href="/dashboard"
              className="hover:text-zinc-900 dark:hover:text-white transition-colors flex items-center gap-1 group"
            >
              View Dashboard{" "}
              <ArrowRight
                size={12}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </a>
          </footer>
        </div>
      </main>

      {/* RIGHT COLUMN: URL List */}
      <aside className="flex-1 bg-white dark:bg-zinc-950 h-full overflow-y-auto">
        <div className="p-6 md:p-10 lg:p-12 xl:p-16 max-w-4xl mx-auto">
          <div className="flex items-end justify-between mb-8 pb-6 border-b border-zinc-100 dark:border-white/5">
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Recent Links
            </h2>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-600 bg-zinc-100 dark:bg-zinc-900 px-3 py-1 rounded-full">
              {displayedUrls.length} Active
            </span>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 bg-zinc-100 dark:bg-zinc-900/50 rounded-2xl w-full"
                />
              ))}
            </div>
          ) : displayedUrls.length === 0 ? (
            <div className="py-32 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-zinc-100 dark:border-white/5">
                <LinkIcon
                  size={24}
                  className="text-zinc-300 dark:text-zinc-700"
                  weight="duotone"
                />
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-base font-medium">
                No links generated yet.
              </p>
              <p className="text-zinc-400 dark:text-zinc-600 text-sm mt-2">
                Create your first short link on the left.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {displayedUrls.map((u) => (
                <div
                  key={u.id}
                  className="url-card group p-5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] rounded-2xl hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <a
                        href={`/${u.shortCode}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-base font-bold text-zinc-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate"
                      >
                        /{u.shortCode}
                      </a>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-semibold">
                        <ChartBar size={14} weight="bold" />
                        {u.totalClicks}
                      </div>
                    </div>
                    {u.title && (
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
                        {u.title}
                      </p>
                    )}
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate max-w-[60ch]">
                      {u.originalUrl}
                    </p>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-3 font-mono font-medium uppercase tracking-wider">
                      {formatDate(u.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleCopy(u.shortCode)}
                      aria-label={
                        copied === u.shortCode ? "Copied" : "Copy link"
                      }
                      className="p-2.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all active:scale-95"
                    >
                      {copied === u.shortCode ? (
                        <Check
                          size={18}
                          weight="bold"
                          className="text-emerald-500"
                        />
                      ) : (
                        <Copy size={18} weight="bold" />
                      )}
                    </button>
                    <a
                      href={`/dashboard/${u.shortCode}`}
                      aria-label="View analytics"
                      className="p-2.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all active:scale-95"
                    >
                      <ChartBar size={18} weight="bold" />
                    </a>
                    <div className="w-px h-6 bg-zinc-200 dark:bg-white/10 mx-1"></div>
                    <button
                      onClick={() => handleDelete(u.shortCode)}
                      aria-label="Delete link"
                      className="p-2.5 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all active:scale-95"
                    >
                      <Trash size={18} weight="bold" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
