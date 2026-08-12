"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, TrendingUp, Link2, BarChart3, ArrowRight } from "lucide-react";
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
      <div className="bg-zinc-900 text-white px-3 py-2 text-xs font-mono border border-zinc-700">
        <p className="text-zinc-400">{label}</p>
        <p className="font-bold">{payload[0].value} clicks</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats/overview")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-[100dvh] bg-white dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-xs text-zinc-400 dark:text-zinc-500 animate-pulse">Loading...</p>
    </div>
  );

  if (!data) return (
    <div className="min-h-[100dvh] bg-white dark:bg-zinc-950 flex items-center justify-center">
      <p className="font-mono text-xs text-red-500">Failed to load data</p>
    </div>
  );

  const deviceEntries = Object.entries(data.deviceBreakdown).sort((a, b) => b[1] - a[1]);
  const deviceTotal = deviceEntries.reduce((s, [, v]) => s + v, 0);

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans">
      {/* Top nav */}
      <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 px-8 h-14 flex items-center justify-between max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </a>
          <span className="text-zinc-200 dark:text-zinc-800">|</span>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-zinc-900 dark:bg-white rounded-sm" />
            <span className="font-mono text-xs font-bold tracking-tight">u-shot</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <h1 className="text-sm font-semibold">Overview</h1>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-[1400px] mx-auto px-8 py-12">
        {/* Stat row */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 mb-8"
        >
          {[
            { label: "Total links", value: data.totalUrls, icon: Link2 },
            { label: "Total clicks", value: data.totalClicks, icon: TrendingUp },
            { label: "Top link clicks", value: data.topLinks[0]?.totalClicks ?? 0, icon: BarChart3 },
            { label: "Avg clicks/link", value: data.totalUrls ? Math.round(data.totalClicks / data.totalUrls) : 0, icon: BarChart3 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-zinc-400">
                <Icon className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
              </div>
              <p className="text-4xl font-bold tracking-tighter font-mono">{value.toLocaleString()}</p>
            </div>
          ))}
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left: Chart + Device breakdown */}
          <div className="md:col-span-2 space-y-8">
            {/* Clicks per day */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white border border-zinc-200 p-6"
            >
              <h2 className="text-sm font-semibold mb-6">Clicks, last 7 days</h2>
              <ResponsiveContainer width="100%" height={180} data-testid="line-chart-overview">
                <LineChart data={data.clicksPerDay}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fontFamily: "monospace", fill: "#a1a1aa" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fontFamily: "monospace", fill: "#a1a1aa" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={28}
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

            {/* Device breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="bg-white border border-zinc-200 p-6"
            >
              <h2 className="text-sm font-semibold mb-6">Device breakdown</h2>
              {deviceEntries.length === 0 ? (
                <p className="text-zinc-400 text-sm">No data</p>
              ) : (
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%" data-testid="pie-chart-container">
                    <PieChart>
                      <Pie
                        data={deviceEntries.map(([name, count]) => ({ name, value: count }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={2}
                        dataKey="value"
                        stroke="none"
                      >
                        {deviceEntries.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={["#18181b", "#52525b", "#a1a1aa", "#d4d4d8", "#f4f4f5"][index % 5]} />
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
            </motion.div>
          </div>

          {/* Right: Top links */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white border border-zinc-200 p-6 h-fit"
          >
            <h2 className="text-sm font-semibold mb-6">Top links</h2>
            {data.topLinks.length === 0 ? (
              <p className="text-zinc-400 text-sm">No links yet</p>
            ) : (
              <div className="space-y-1">
                {data.topLinks.map((link, i) => (
                  <a
                    key={link.id}
                    href={`/dashboard/${link.shortCode}`}
                    className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0 hover:bg-zinc-50 -mx-2 px-2 group transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-semibold text-zinc-900 group-hover:text-zinc-700">
                        /{link.shortCode}
                      </p>
                      {link.title && (
                        <p className="text-xs text-zinc-400 truncate mt-0.5">{link.title}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      <span className="font-mono text-xs text-zinc-500">{link.totalClicks}</span>
                      <ArrowRight className="w-3 h-3 text-zinc-300 group-hover:text-zinc-600 transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
