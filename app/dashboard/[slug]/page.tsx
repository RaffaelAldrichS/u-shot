"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Copy, ExternalLink } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

interface Click {
  id: number;
  urlId: number;
  ip: string | null;
  country: string | null;
  city: string | null;
  deviceType: string | null;
  browser: string | null;
  os: string | null;
  referrer: string | null;
  createdAt: number;
}

interface SlugStats {
  url: {
    id: number;
    shortCode: string;
    originalUrl: string;
    title: string | null;
    createdAt: number;
    totalClicks: number;
  };
  clicksPerDay: { date: string; count: number }[];
  countryBreakdown: { country: string; count: number }[];
  recentClicks: Click[];
}

function formatDate(ts: number) {
  return new Date(ts * 1000).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 text-white px-3 py-2 text-xs font-mono border border-zinc-700">
        <p className="text-zinc-400">{label}</p>
        <p className="font-bold">{payload[0].value} clicks</p>
      </div>
    );
  }
  return null;
};

export default function SlugDashboardPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<SlugStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/stats/${slug}`)
      .then(async (r) => {
        if (r.status === 404) { setNotFound(true); return; }
        const d = await r.json();
        setData(d);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  function handleCopy() {
    navigator.clipboard.writeText(`${window.location.origin}/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return (
    <div className="min-h-[100dvh] bg-white dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-xs text-zinc-400 dark:text-zinc-500 animate-pulse">Loading...</p>
    </div>
  );

  if (notFound) return (
    <div className="min-h-[100dvh] bg-white dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-xs text-red-500">Link not found</p>
    </div>
  );

  if (!data) return null;

  const { url } = data;
  const maxCountry = data.countryBreakdown[0]?.count ?? 1;

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans">
      {/* Nav */}
      <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 px-8 h-14 flex items-center justify-between max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Overview
          </a>
          <span className="text-zinc-200 dark:text-zinc-800">|</span>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-zinc-900 dark:bg-white rounded-sm" />
            <span className="font-mono text-xs font-bold tracking-tight">u-shot</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-sm font-semibold">/{url.shortCode}</span>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-[1400px] mx-auto px-8 py-12">
        {/* Link info strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white border border-zinc-200 p-6 mb-8 grid md:grid-cols-[1fr_auto] gap-6 items-start"
        >
          <div className="min-w-0">
            {url.title && <p className="text-base font-semibold mb-1">{url.title}</p>}
            <a
              href={url.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-zinc-500 hover:text-zinc-900 break-all flex items-start gap-1.5 group transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 mt-0.5 shrink-0 text-zinc-300 group-hover:text-zinc-700 transition-colors" />
              {url.originalUrl}
            </a>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="font-mono text-xs text-zinc-500 border border-zinc-200 px-3 py-2 bg-zinc-50 select-all">
              {typeof window !== "undefined" ? window.location.origin : ""}/{url.shortCode}
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 text-xs px-3 py-2 border border-zinc-200 hover:bg-zinc-50 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 mb-8"
        >
          {[
            { label: "Total clicks", value: url.totalClicks },
            { label: "Countries reached", value: data.countryBreakdown.length },
            { label: "Days tracked", value: data.clicksPerDay.filter(d => d.count > 0).length },
            { label: "Recent events", value: data.recentClicks.length },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white p-6">
              <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-3">{label}</p>
              <p className="text-4xl font-bold tracking-tighter font-mono">{value.toLocaleString()}</p>
            </div>
          ))}
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Clicks per day */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white border border-zinc-200 p-6"
          >
            <h2 className="text-sm font-semibold mb-6">Clicks, last 30 days</h2>
                <ResponsiveContainer width="100%" height={180} data-testid="line-chart-slug">
                  <LineChart data={data.clicksPerDay}>
                    <XAxis
                      dataKey="date"
                  tick={{ fontSize: 10, fontFamily: "monospace", fill: "#a1a1aa" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 10, fontFamily: "monospace", fill: "#a1a1aa" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={24}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#e4e4e7", strokeWidth: 1 }} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#18181b"
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 3, fill: "#18181b" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Country breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="bg-white border border-zinc-200 p-6"
          >
            <h2 className="text-sm font-semibold mb-6">Top 10 countries</h2>
            {data.countryBreakdown.length === 0 ? (
              <p className="text-zinc-400 text-sm">No geographic data</p>
            ) : (
              <div className="h-[180px]" data-testid="bar-chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.countryBreakdown.slice(0, 10)} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="country" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 11, fontFamily: "monospace", fill: "#3f3f46" }}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f4f4f5" }} />
                    <Bar dataKey="count" fill="#18181b" radius={[0, 4, 4, 0]}>
                      {data.countryBreakdown.slice(0, 10).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={["#18181b", "#3f3f46", "#52525b", "#71717a", "#a1a1aa"][index % 5]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>
        </div>

        {/* Recent clicks table */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white border border-zinc-200 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent clicks</h2>
            <span className="font-mono text-xs text-zinc-400">{data.recentClicks.length} events</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100">
                  {["Time", "Device", "OS", "Browser", "Country", "City"].map((h) => (
                    <th key={h} className="text-left text-xs text-zinc-400 font-medium px-6 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {data.recentClicks.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-3 whitespace-nowrap text-xs font-mono text-zinc-500">{formatDate(c.createdAt)}</td>
                    <td className="px-6 py-3 text-xs text-zinc-700 capitalize">{c.deviceType ?? <span className="text-zinc-300">n/a</span>}</td>
                    <td className="px-6 py-3 text-xs text-zinc-700">{c.os ?? <span className="text-zinc-300">n/a</span>}</td>
                    <td className="px-6 py-3 text-xs text-zinc-700">{c.browser ?? <span className="text-zinc-300">n/a</span>}</td>
                    <td className="px-6 py-3 text-xs text-zinc-700">{c.country ?? <span className="text-zinc-300">n/a</span>}</td>
                    <td className="px-6 py-3 text-xs text-zinc-700">{c.city ?? <span className="text-zinc-300">n/a</span>}</td>
                  </tr>
                ))}
                {data.recentClicks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-400 text-sm">
                      No clicks recorded yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
