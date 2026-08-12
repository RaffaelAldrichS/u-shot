"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Copy, ArrowSquareOut, Check } from "@phosphor-icons/react";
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
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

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
      <div className="bg-zinc-900 dark:bg-zinc-950 text-white px-4 py-2.5 text-xs font-mono border border-zinc-200 dark:border-white/10 rounded-xl shadow-lg">
        <p className="text-zinc-400 mb-1">{label}</p>
        <p className="font-bold text-sm text-zinc-100">{payload[0].value} clicks</p>
      </div>
    );
  }
  return null;
};

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export default function SlugDashboardPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<SlugStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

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

  useGSAP(() => {
    if (!loading && data) {
      gsap.from(".stagger-card", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: "expo.out",
      });
    }
  }, { scope: containerRef, dependencies: [loading, data] });

  function handleCopy() {
    navigator.clipboard.writeText(`${window.location.origin}/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-sm text-zinc-500 animate-pulse">Loading analytics...</p>
    </div>
  );

  if (notFound) return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-sm text-red-500">Link not found</p>
    </div>
  );

  if (!data) return null;

  const { url } = data;

  return (
    <main ref={containerRef} className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans p-6 md:p-12 transition-colors duration-300">
      {/* Top Nav */}
      <header className="max-w-7xl mx-auto flex items-center justify-between mb-12 pb-6 border-b border-zinc-200 dark:border-white/5">
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={16} /> Overview
          </a>
          <span className="text-zinc-300 dark:text-zinc-800">|</span>
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 bg-zinc-900 dark:bg-white rounded-sm" />
            <span className="font-mono text-xs font-bold tracking-tight text-zinc-900 dark:text-white">u-shot</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-sm font-bold tracking-tight text-zinc-900 dark:text-white">/{url.shortCode}</span>
          <ThemeToggle />
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        {/* Link info strip */}
        <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="min-w-0">
            {url.title && <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">{url.title}</h2>}
            <a
              href={url.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white break-all flex items-center gap-2 group transition-colors font-medium"
            >
              <ArrowSquareOut size={16} className="shrink-0 text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
              {url.originalUrl}
            </a>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-white/10 px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-black/30 select-all">
              {typeof window !== "undefined" ? window.location.origin : ""}/{url.shortCode}
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 text-xs px-4 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-xl font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95"
            >
              {copied ? <><Check size={14} weight="bold" /> Copied</> : <><Copy size={14} weight="bold" /> Copy</>}
            </button>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total clicks", value: url.totalClicks },
            { label: "Countries reached", value: data.countryBreakdown.length },
            { label: "Days tracked", value: data.clicksPerDay.filter(d => d.count > 0).length },
            { label: "Recent events", value: data.recentClicks.length },
          ].map(({ label, value }) => (
            <div key={label} className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm">
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">{label}</p>
              <p className="text-3xl md:text-4xl font-bold tracking-tighter font-mono text-zinc-950 dark:text-white">{value.toLocaleString()}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Clicks per day */}
          <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm">
            <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 mb-6">Clicks, last 30 days</h2>
            <div className="h-[240px]" data-testid="line-chart-slug">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.clicksPerDay}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fontFamily: "monospace", fill: "#71717a" }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 10, fontFamily: "monospace", fill: "#71717a" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={24}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="currentColor"
                    className="text-zinc-900 dark:text-white"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Country breakdown */}
          <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm">
            <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 mb-6">Top 10 countries</h2>
            {data.countryBreakdown.length === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-600 text-sm">No geographic data</p>
            ) : (
              <div className="h-[240px]" data-testid="bar-chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.countryBreakdown.slice(0, 10)} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="country" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 11, fontFamily: "monospace", fill: "#71717a" }}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
                    <Bar dataKey="count" fill="currentColor" className="text-zinc-900 dark:text-white" radius={[0, 4, 4, 0]}>
                      {data.countryBreakdown.slice(0, 10).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Recent clicks table */}
        <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">Recent clicks</h2>
            <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-600 bg-zinc-100 dark:bg-zinc-900 px-3 py-1 rounded-full">{data.recentClicks.length} events</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/30">
                  {["Time", "Device", "OS", "Browser", "Country", "City"].map((h) => (
                    <th key={h} className="text-zinc-500 dark:text-zinc-400 font-bold text-xs uppercase tracking-wider px-6 py-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
                {data.recentClicks.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.01] transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-zinc-400 dark:text-zinc-500">{formatDate(c.createdAt)}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-zinc-700 dark:text-zinc-300 capitalize">{c.deviceType ?? <span className="text-zinc-300 dark:text-zinc-700">n/a</span>}</td>
                    <td className="px-6 py-4 text-xs text-zinc-600 dark:text-zinc-400">{c.os ?? <span className="text-zinc-300 dark:text-zinc-700">n/a</span>}</td>
                    <td className="px-6 py-4 text-xs text-zinc-600 dark:text-zinc-400">{c.browser ?? <span className="text-zinc-300 dark:text-zinc-700">n/a</span>}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-zinc-700 dark:text-zinc-300">{c.country ?? <span className="text-zinc-300 dark:text-zinc-700">n/a</span>}</td>
                    <td className="px-6 py-4 text-xs text-zinc-600 dark:text-zinc-400">{c.city ?? <span className="text-zinc-300 dark:text-zinc-700">n/a</span>}</td>
                  </tr>
                ))}
                {data.recentClicks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center text-zinc-400 dark:text-zinc-600 text-sm">
                      No clicks recorded yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}