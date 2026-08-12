"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Link2, Copy, BarChart3, Trash2, ArrowRight, Check } from "lucide-react";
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
  const { history: urlHistory, addHistoryItem, removeHistoryItem } = useUrlHistory();
  const [displayedUrls, setDisplayedUrls] = useState<UrlItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ originalUrl: "", alias: "", title: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const fetchUrls = useCallback(async () => {
    if (urlHistory.length === 0) {
      setDisplayedUrls([]);
      setLoading(false);
      return;
    }
    try {
      const codes = urlHistory.map(item => item.shortCode).join(',');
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
    <div className="min-h-[100dvh] bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-100 dark:selection:bg-zinc-800 grid grid-cols-1 md:grid-cols-[40%_1fr]">
      {/* LEFT COLUMN: Hero & Form */}
      <main className="w-full flex flex-col bg-zinc-50 dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 z-10 md:sticky md:top-0 md:h-[100dvh] overflow-y-auto">
        <div className="p-6 md:p-10 lg:p-12 flex flex-col min-h-full">
          <header className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 bg-zinc-900 dark:bg-white rounded-sm" />
                <span className="font-mono text-xs font-bold tracking-tight text-zinc-900 dark:text-white">u-shot</span>
              </div>
              <ThemeToggle />
            </div>
            <h1 className="text-3xl md:text-4xl tracking-tight leading-none mb-4 font-bold text-zinc-950 dark:text-white">
              Precise link<br />shortening.
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-[40ch] text-sm">
              Generate concise URLs with real-time insight into traffic, geography, and device usage.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex-1">
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Target URL
                </label>
                <input
                  type="url"
                  required
                  value={form.originalUrl}
                  onChange={(e) => setForm((f) => ({ ...f, originalUrl: e.target.value }))}
                  placeholder="https://example.com/very/long/url"
                  className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-3 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-shadow"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Alias
                  </label>
                  <input
                    type="text"
                    value={form.alias}
                    onChange={(e) => setForm((f) => ({ ...f, alias: e.target.value }))}
                    placeholder="optional"
                    className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-3 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-shadow"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="optional"
                    className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-3 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-shadow"
                  />
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={reduce ? undefined : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-red-600 dark:text-red-400 text-xs font-medium"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 py-2.5 text-sm font-semibold hover:bg-zinc-700 dark:hover:bg-zinc-100 disabled:opacity-40 transition-all active:scale-[0.98] flex items-center justify-center gap-2 rounded-md"
                >
                  {submitting ? "Generating..." : "Create short link"}
                  {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </form>

          <footer className="mt-auto pt-8 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-500 flex items-center justify-between">
            <span>u-shot</span>
            <a
              href="/dashboard"
              className="hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              View Dashboard
            </a>
          </footer>
        </div>
      </main>

      {/* RIGHT COLUMN: URL List */}
      <aside className="w-full min-h-[100dvh] bg-white dark:bg-zinc-950">
        <div className="p-6 md:p-10 lg:p-12 max-w-2xl">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Recent Links
            </h2>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">
              {displayedUrls.length} total
            </span>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-5">
              <div className="h-14 bg-zinc-50 dark:bg-zinc-900 rounded-md w-full" />
              <div className="h-14 bg-zinc-50 dark:bg-zinc-900 rounded-md w-full" />
              <div className="h-14 bg-zinc-50 dark:bg-zinc-900 rounded-md w-3/4" />
            </div>
          ) : displayedUrls.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 bg-zinc-50 dark:bg-zinc-900 rounded-full flex items-center justify-center mb-3 border border-zinc-200 dark:border-zinc-800">
                <Link2 className="w-4 h-4 text-zinc-400" />
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">No links generated yet.</p>
              <p className="text-zinc-400 dark:text-zinc-600 text-xs mt-1">Create your first short link above.</p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {displayedUrls.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={reduce ? undefined : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.35,
                    delay: reduce ? 0 : Math.min(i * 0.04, 0.18),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <a
                        href={`/${u.shortCode}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-sm font-semibold text-zinc-900 dark:text-white hover:underline decoration-zinc-300 dark:decoration-zinc-600 underline-offset-4"
                      >
                        /{u.shortCode}
                      </a>
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-medium">
                        <BarChart3 className="w-3 h-3" />
                        {u.totalClicks}
                      </div>
                    </div>
                    {u.title && (
                      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-0.5">
                        {u.title}
                      </p>
                    )}
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate max-w-[52ch]">
                      {u.originalUrl}
                    </p>
                    <p className="text-xs text-zinc-400 dark:text-zinc-600 mt-1.5 font-mono">
                      {formatDate(u.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleCopy(u.shortCode)}
                      aria-label={copied === u.shortCode ? "Copied" : "Copy link"}
                      className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                    >
                      {copied === u.shortCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={`/dashboard/${u.shortCode}`}
                      aria-label="View analytics"
                      className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleDelete(u.shortCode)}
                      aria-label="Delete link"
                      className="p-2 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
