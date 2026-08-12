"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";
import { ArrowLeft, TrendUp, Link as LinkIcon, ChartBar, ArrowRight, GithubLogo, TwitterLogo } from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface Overview {
  totalUrls: number;
  totalClicks: number;
  clicksPerDay: { date: string; count: number }[];
  deviceBreakdown: Record<string, number>;
  topLinks: {
    id: number;
    shortCode: string;
    originalUrl: string;
    title: string | null;
    totalClicks: number;
  }[];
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

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);

  useEffect(() => {
    fetch("/api/stats/overview")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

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

  if (loading) return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-sm text-zinc-500 animate-pulse">Loading analytics...</p>
    </div>
  );

  if (!data) return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-sm text-red-500">Failed to load data</p>
    </div>
  );

  const deviceEntries = Object.entries(data.deviceBreakdown).sort((a, b) => b[1] - a[1]);

  return (
    <main ref={containerRef} className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans p-6 md:p-12 transition-colors duration-300">
      {/* Top Nav */}
      <header className="max-w-7xl mx-auto flex items-center justify-between mb-12 pb-6 border-b border-zinc-200 dark:border-white/5">
        <div className="flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={16} /> Back
          </a>
          <span className="text-zinc-300 dark:text-zinc-800">|</span>
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 bg-zinc-900 dark:bg-white rounded-sm" />
            <span className="font-mono text-xs font-bold tracking-tight text-zinc-900 dark:text-white">u-shot</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold tracking-tight text-zinc-500 dark:text-zinc-400">Overview</span>
          <ThemeToggle />
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        {/* Stat row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Links", value: data.totalUrls, icon: LinkIcon },
            { label: "Total Clicks", value: data.totalClicks, icon: TrendUp },
            { label: "Top Link Clicks", value: data.topLinks[0]?.totalClicks ?? 0, icon: ChartBar },
            { label: "Avg Clicks / Link", value: data.totalUrls ? Math.round(data.totalClicks / data.totalUrls) : 0, icon: ChartBar },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
                <Icon size={18} />
                <span className="text-sm font-semibold">{label}</span>
              </div>
              <p className="text-3xl md:text-4xl font-bold tracking-tighter font-mono text-zinc-950 dark:text-white">
                {value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left: Chart + Device breakdown */}
          <div className="md:col-span-2 space-y-8">
            {/* Clicks per day */}
            <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm">
              <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 mb-6">Clicks, last 7 days</h2>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%" data-testid="line-chart-overview">
                  <LineChart data={data.clicksPerDay}>
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fontFamily: "monospace", fill: "#71717a" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fontFamily: "monospace", fill: "#71717a" }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                      width={28}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="currentColor"
                      className="text-zinc-900 dark:text-white"
                      strokeWidth={2.5}
                      dot={{ r: 4, strokeWidth: 0, fill: "currentColor" }}
                      activeDot={{ r: 6, fill: "currentColor" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Device breakdown */}
            <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm">
              <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 mb-6">Device breakdown</h2>
              {deviceEntries.length === 0 ? (
                <p className="text-zinc-400 dark:text-zinc-600 text-sm">No data available</p>
              ) : (
                <div className="h-[220px]" data-testid="pie-chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deviceEntries.map(([name, count]) => ({ name, value: count }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {deviceEntries.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend 
                        verticalAlign="middle" 
                        align="right"
                        layout="vertical"
                        iconType="circle"
                        wrapperStyle={{ fontSize: '12px', fontFamily: 'monospace' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Right: Top links */}
          <div className="stagger-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-6 md:p-8 rounded-2xl shadow-sm h-fit">
            <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 mb-6">Top links</h2>
            {data.topLinks.length === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-600 text-sm">No links generated yet</p>
            ) : (
              <div className="flex flex-col gap-1">
                {data.topLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`/dashboard/${link.shortCode}`}
                    className="flex items-center justify-between p-3.5 border-b border-zinc-100 dark:border-white/5 last:border-0 hover:bg-zinc-50 dark:hover:bg-white/[0.02] -mx-3 px-3 rounded-xl group transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-bold text-zinc-900 dark:text-white group-hover:text-zinc-700 dark:group-hover:text-zinc-300">
                        /{link.shortCode}
                      </p>
                      {link.title && (
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-1">{link.title}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      <span className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">{link.totalClicks}</span>
                      <ArrowRight size={14} className="text-zinc-300 dark:text-zinc-700 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all" weight="bold" />
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}