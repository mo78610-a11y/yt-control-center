"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Workflow, PenTool, Tv2, BarChart3,
  Settings, Zap, ChevronLeft, ChevronRight, Menu, X,
  DollarSign, Eye, Film, Upload, Clock, Activity,
  ArrowUpRight, ArrowDownRight, PlayCircle, Brain,
  Mic, Image, CheckCircle2, AlertCircle, Loader2,
  TrendingUp, Users, Globe, Target, Sparkles,
  Copy, RefreshCw, Send, Volume2, Video,
  Hash, FileText, Palette, Shield, Key, Bell,
  ChevronDown, ExternalLink, Play, Pause, SkipForward,
  MoreHorizontal, Search, Filter, Plus, Trash2, Edit3,
  Download, Share2, Star, Bookmark, MessageSquare,
} from "lucide-react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

/* ─────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────── */
type Page = "dashboard" | "pipeline" | "generate" | "channels" | "analytics" | "settings";
type PipelineStatus = "complete" | "processing" | "waiting" | "error";

interface NavItem {
  id: Page;
  label: string;
  icon: typeof LayoutDashboard;
}

interface StatCard {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: typeof DollarSign;
  color: string;
  bgColor: string;
  change: number;
}

interface PipelineStage {
  name: string;
  icon: typeof Brain;
  progress: number;
  status: PipelineStatus;
  eta?: string;
}

interface VideoEntry {
  id: string;
  title: string;
  channel: string;
  views: string;
  revenue: string;
  status: "live" | "processing" | "scheduled" | "error";
  publishedAt: string;
  thumbnail: string;
}

interface Channel {
  id: string;
  name: string;
  niche: string;
  subscribers: string;
  rpm: string;
  videosToday: number;
  status: "active" | "paused" | "setup";
  revenue24h: string;
}

/* ─────────────────────────────────────────────
   MOCK DATA
   ───────────────────────────────────────────── */
const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Command Center", icon: LayoutDashboard },
  { id: "pipeline", label: "Pipeline", icon: Workflow },
  { id: "generate", label: "Script Generator", icon: PenTool },
  { id: "channels", label: "Channels", icon: Tv2 },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const STATS: StatCard[] = [
  { label: "Daily Revenue", value: 4823, prefix: "$", icon: DollarSign, color: "text-emerald", bgColor: "bg-emerald-dim", change: 12.4 },
  { label: "Views (24h)", value: 287400, icon: Eye, color: "text-cyan", bgColor: "bg-cyan-dim", change: 8.7 },
  { label: "Videos Published", value: 42, icon: Film, color: "text-amber", bgColor: "bg-amber-dim", change: 5.2 },
  { label: "Active Channels", value: 15, icon: Tv2, color: "text-cyan", bgColor: "bg-cyan-dim", change: 0 },
];

const PIPELINE_STAGES: PipelineStage[] = [
  { name: "Topic Research", icon: Search, progress: 100, status: "complete" },
  { name: "Script Generation", icon: Brain, progress: 100, status: "complete" },
  { name: "Voice Synthesis", icon: Mic, progress: 100, status: "complete" },
  { name: "Visual Generation", icon: Image, progress: 78, status: "processing", eta: "~4 min" },
  { name: "Video Assembly", icon: Film, progress: 0, status: "waiting" },
  { name: "Upload & Optimize", icon: Upload, progress: 0, status: "waiting" },
];

const RECENT_VIDEOS: VideoEntry[] = [
  { id: "v1", title: "5 AI Tools Replacing $100K Jobs in 2026", channel: "AI Money Lab", views: "142K", revenue: "$847", status: "live", publishedAt: "2h ago", thumbnail: "" },
  { id: "v2", title: "ChatGPT vs Claude 4: The Final Showdown", channel: "Tech Decoded", views: "89K", revenue: "$523", status: "live", publishedAt: "4h ago", thumbnail: "" },
  { id: "v3", title: "How I Built a $50K/Month AI Business", channel: "Wealth Engine", views: "67K", revenue: "$412", status: "live", publishedAt: "6h ago", thumbnail: "" },
  { id: "v4", title: "The Passive Income Blueprint with AI Agents", channel: "AI Money Lab", views: "203K", revenue: "$1,247", status: "live", publishedAt: "8h ago", thumbnail: "" },
  { id: "v5", title: "Why Every Developer Should Be Scared", channel: "Tech Decoded", views: "54K", revenue: "$318", status: "processing", publishedAt: "12h ago", thumbnail: "" },
  { id: "v6", title: "Build Your First AI SaaS in 24 Hours", channel: "Code Factory", views: "—", revenue: "—", status: "scheduled", publishedAt: "In 2h", thumbnail: "" },
];

const CHANNELS: Channel[] = [
  { id: "c1", name: "AI Money Lab", niche: "Finance / AI", subscribers: "245K", rpm: "$32.40", videosToday: 3, status: "active", revenue24h: "$1,247" },
  { id: "c2", name: "Tech Decoded", niche: "Technology", subscribers: "189K", rpm: "$28.10", videosToday: 3, status: "active", revenue24h: "$892" },
  { id: "c3", name: "Wealth Engine", niche: "Personal Finance", subscribers: "312K", rpm: "$35.80", videosToday: 3, status: "active", revenue24h: "$1,523" },
  { id: "c4", name: "Code Factory", niche: "Programming", subscribers: "97K", rpm: "$22.50", videosToday: 2, status: "active", revenue24h: "$445" },
  { id: "c5", name: "Legal Eagle AI", niche: "Legal / Compliance", subscribers: "78K", rpm: "$45.20", videosToday: 3, status: "active", revenue24h: "$716" },
  { id: "c6", name: "Health Matrix", niche: "Health & Wellness", subscribers: "156K", rpm: "$18.90", videosToday: 0, status: "paused", revenue24h: "$0" },
  { id: "c7", name: "Crypto Signals", niche: "Cryptocurrency", subscribers: "134K", rpm: "$26.70", videosToday: 3, status: "active", revenue24h: "$634" },
  { id: "c8", name: "SaaS Blueprint", niche: "SaaS / B2B", subscribers: "62K", rpm: "$52.10", videosToday: 2, status: "active", revenue24h: "$521" },
];

const REVENUE_DATA = [
  { day: "Mon", revenue: 3200, views: 180000 },
  { day: "Tue", revenue: 4100, views: 220000 },
  { day: "Wed", revenue: 3800, views: 195000 },
  { day: "Thu", revenue: 4500, views: 260000 },
  { day: "Fri", revenue: 5200, views: 310000 },
  { day: "Sat", revenue: 4823, views: 287000 },
  { day: "Sun", revenue: 4600, views: 275000 },
];

const NICHE_PIE = [
  { name: "Finance", value: 35, color: "#00FF88" },
  { name: "Tech", value: 25, color: "#00E5FF" },
  { name: "Legal", value: 15, color: "#FFB800" },
  { name: "SaaS", value: 12, color: "#A78BFA" },
  { name: "Crypto", value: 8, color: "#FF3B3B" },
  { name: "Other", value: 5, color: "#64708D" },
];

/* ─────────────────────────────────────────────
   HELPER COMPONENTS
   ───────────────────────────────────────────── */
function AnimatedNumber({ target, prefix = "", suffix = "" }: { target: number; prefix?: string; suffix?: string }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame: number;
    const duration = 1400;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <span className="tabular-nums">{prefix}{value.toLocaleString()}{suffix}</span>;
}

function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald animate-pulse-dot",
    live: "bg-emerald animate-pulse-dot",
    complete: "bg-emerald",
    processing: "bg-cyan animate-pulse",
    waiting: "bg-slate-600",
    scheduled: "bg-amber animate-pulse",
    paused: "bg-amber",
    error: "bg-crimson animate-pulse",
    setup: "bg-slate-500",
  };
  return <div className={`w-2 h-2 rounded-full shrink-0 ${map[status] || "bg-slate-600"}`} />;
}

function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function ProgressBar({ value, color = "cyan" }: { value: number; color?: string }) {
  const colors: Record<string, string> = {
    cyan: "bg-cyan shadow-glow-cyan",
    emerald: "bg-emerald shadow-glow-emerald",
    amber: "bg-amber shadow-glow-amber",
    crimson: "bg-crimson shadow-glow-crimson",
  };
  return (
    <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${colors[color] || colors.cyan}`}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE: DASHBOARD (Command Center)
   ───────────────────────────────────────────── */
function DashboardPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Command Center"
        subtitle="Real-time overview of your AI YouTube empire"
        action={
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan/10 border border-cyan/20 text-cyan text-sm font-medium hover:bg-cyan/20 hover:shadow-glow-cyan transition-all">
            <Zap className="w-4 h-4" />
            Generate Batch
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className={`card-base card-hover p-4 ${s.bgColor}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] mono text-slate-400 uppercase tracking-widest">{s.label}</span>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className={`text-3xl font-bold mono ${s.color}`}>
              <AnimatedNumber target={s.value} prefix={s.prefix || ""} suffix={s.suffix || ""} />
            </p>
            {s.change !== 0 && (
              <div className="flex items-center gap-1 mt-2">
                {s.change > 0 ? (
                  <ArrowUpRight className="w-3 h-3 text-emerald" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-crimson" />
                )}
                <span className={`text-xs mono ${s.change > 0 ? "text-emerald" : "text-crimson"}`}>
                  {s.change > 0 ? "+" : ""}{s.change}%
                </span>
                <span className="text-[11px] text-slate-500 ml-1">vs yesterday</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Pipeline + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 card-base p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Workflow className="w-4 h-4 text-cyan" />
              <h3 className="text-sm font-semibold">Active Pipeline</h3>
            </div>
            <div className="flex items-center gap-2">
              <StatusDot status="processing" />
              <span className="text-xs mono text-cyan">3 videos in queue</span>
            </div>
          </div>
          <div className="space-y-4">
            {PIPELINE_STAGES.map((stage) => {
              const stColor = stage.status === "complete" ? "emerald" : stage.status === "processing" ? "cyan" : "slate-600";
              return (
                <div key={stage.name} className="flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                    stage.status === "complete" ? "bg-emerald-dim border-emerald/20" :
                    stage.status === "processing" ? "bg-cyan-dim border-cyan/20" :
                    "bg-surface-2 border-white/5"
                  }`}>
                    {stage.status === "complete" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald" />
                    ) : stage.status === "processing" ? (
                      <Loader2 className="w-4 h-4 text-cyan animate-spin" />
                    ) : (
                      <stage.icon className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium">{stage.name}</span>
                      <div className="flex items-center gap-2">
                        {stage.eta && <span className="text-[11px] mono text-slate-500">{stage.eta}</span>}
                        <span className={`text-xs mono ${
                          stage.status === "complete" ? "text-emerald" :
                          stage.status === "processing" ? "text-cyan" :
                          "text-slate-500"
                        }`}>{stage.status}</span>
                      </div>
                    </div>
                    <ProgressBar value={stage.progress} color={stage.status === "complete" ? "emerald" : "cyan"} />
                  </div>
                  <span className="text-xs mono text-slate-500 w-10 text-right">{stage.progress}%</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card-base p-5"
        >
          <div className="flex items-center gap-2 mb-5">
            <Zap className="w-4 h-4 text-amber" />
            <h3 className="text-sm font-semibold">Quick Actions</h3>
          </div>
          <div className="space-y-1.5">
            {[
              { label: "Generate Batch (15 videos)", icon: PlayCircle, color: "text-cyan" },
              { label: "Run Full Pipeline", icon: Workflow, color: "text-emerald" },
              { label: "Revenue Report", icon: TrendingUp, color: "text-amber" },
              { label: "Channel Health Check", icon: Activity, color: "text-cyan" },
              { label: "Export Analytics CSV", icon: Download, color: "text-slate-400" },
            ].map((a) => (
              <button
                key={a.label}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface-2 border border-transparent hover:border-white/5 transition-all group text-left"
              >
                <a.icon className={`w-4 h-4 ${a.color} shrink-0`} />
                <span className="text-sm group-hover:text-cyan transition-colors">{a.label}</span>
                <ArrowUpRight className="w-3 h-3 text-slate-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Revenue chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card-base p-5"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald" />
            <h3 className="text-sm font-semibold">7-Day Revenue</h3>
          </div>
          <span className="text-xs mono text-emerald">$30,223 total</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={REVENUE_DATA}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00FF88" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#00FF88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A3E" />
              <XAxis dataKey="day" tick={{ fill: "#64708D", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64708D", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`} />
              <Tooltip
                contentStyle={{ background: "#0C0C18", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12 }}
                labelStyle={{ color: "#8892B0" }}
                itemStyle={{ color: "#00FF88" }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
              />
              <Area type="monotone" dataKey="revenue" stroke="#00FF88" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Recent videos table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card-base overflow-hidden"
      >
        <div className="flex items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-cyan" />
            <h3 className="text-sm font-semibold">Recent Uploads</h3>
          </div>
          <span className="text-xs mono text-slate-500">{RECENT_VIDEOS.length} videos</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-t border-white/5">
                <th className="text-left text-[11px] mono text-slate-500 uppercase tracking-wider px-5 py-3 font-medium">Status</th>
                <th className="text-left text-[11px] mono text-slate-500 uppercase tracking-wider px-3 py-3 font-medium">Title</th>
                <th className="text-left text-[11px] mono text-slate-500 uppercase tracking-wider px-3 py-3 font-medium hidden md:table-cell">Channel</th>
                <th className="text-right text-[11px] mono text-slate-500 uppercase tracking-wider px-3 py-3 font-medium">Views</th>
                <th className="text-right text-[11px] mono text-slate-500 uppercase tracking-wider px-3 py-3 font-medium hidden sm:table-cell">Revenue</th>
                <th className="text-right text-[11px] mono text-slate-500 uppercase tracking-wider px-5 py-3 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_VIDEOS.map((v) => (
                <tr key={v.id} className="border-t border-white/[0.03] hover:bg-surface-2/50 transition-colors">
                  <td className="px-5 py-3"><StatusDot status={v.status} /></td>
                  <td className="px-3 py-3 text-sm font-medium max-w-[260px] truncate">{v.title}</td>
                  <td className="px-3 py-3 text-xs text-slate-400 hidden md:table-cell">{v.channel}</td>
                  <td className="px-3 py-3 text-right text-sm mono text-cyan">{v.views}</td>
                  <td className="px-3 py-3 text-right text-sm mono text-emerald hidden sm:table-cell">{v.revenue}</td>
                  <td className="px-5 py-3 text-right text-xs text-slate-500 flex items-center justify-end gap-1">
                    <Clock className="w-3 h-3" />{v.publishedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE: PIPELINE
   ───────────────────────────────────────────── */
function PipelinePage() {
  const jobs = [
    { id: "JOB-0847", title: "AI Tools Killing Jobs — Finance Niche", stages: [100, 100, 100, 78, 0, 0], status: "rendering" },
    { id: "JOB-0848", title: "Claude 4 Deep Dive — Tech Niche", stages: [100, 100, 65, 0, 0, 0], status: "voiceover" },
    { id: "JOB-0849", title: "Crypto Bull Run 2026 — Crypto Niche", stages: [100, 45, 0, 0, 0, 0], status: "scripting" },
    { id: "JOB-0850", title: "SaaS Pricing Secrets — B2B Niche", stages: [100, 100, 100, 100, 100, 100], status: "complete" },
    { id: "JOB-0851", title: "Legal AI Revolution — Legal Niche", stages: [100, 100, 100, 100, 100, 85], status: "uploading" },
  ];
  const stageNames = ["Research", "Script", "Voice", "Visuals", "Assembly", "Upload"];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Pipeline Monitor"
        subtitle="Track every video through the 6-stage automation pipeline"
        action={
          <div className="flex items-center gap-2">
            <StatusDot status="processing" />
            <span className="text-xs mono text-cyan">3 active jobs</span>
          </div>
        }
      />

      {/* Stage legend */}
      <div className="flex flex-wrap gap-3">
        {stageNames.map((name, i) => (
          <div key={name} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-white/5">
            <span className="text-[11px] mono text-slate-500">{i + 1}</span>
            <span className="text-xs font-medium">{name}</span>
          </div>
        ))}
      </div>

      {/* Jobs */}
      <div className="space-y-3">
        {jobs.map((job, ji) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: ji * 0.08 }}
            className="card-base card-hover p-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-xs mono text-slate-500 bg-surface-2 px-2 py-1 rounded">{job.id}</span>
                <span className="text-sm font-medium">{job.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusDot status={job.status === "complete" ? "complete" : "processing"} />
                <span className={`text-xs mono capitalize ${job.status === "complete" ? "text-emerald" : "text-cyan"}`}>
                  {job.status}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {job.stages.map((progress, si) => (
                <div key={si}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] mono text-slate-500">{stageNames[si]}</span>
                    <span className="text-[10px] mono text-slate-600">{progress}%</span>
                  </div>
                  <ProgressBar
                    value={progress}
                    color={progress === 100 ? "emerald" : progress > 0 ? "cyan" : "slate-600"}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE: SCRIPT GENERATOR
   ───────────────────────────────────────────── */
function ScriptGeneratorPage() {
  const [niche, setNiche] = useState("finance");
  const [tone, setTone] = useState("authoritative");
  const [duration, setDuration] = useState("60");
  const [generating, setGenerating] = useState(false);
  const [script, setScript] = useState("");
  const [title, setTitle] = useState("");

  const handleGenerate = useCallback(() => {
    setGenerating(true);
    setScript("");
    setTitle("");

    // Simulate Claude API streaming
    const mockTitle = "5 AI Tools That Will Replace Your $100K Job by December";
    const mockScript = `[HOOK — 0:00-0:03]
(Emotion: SHOCK — wide eyes, lean forward)
"Five AI tools just made $100,000 jobs obsolete — and nobody is talking about it."

[TENSION — 0:03-0:08]
(Emotion: SERIOUS — direct eye contact)
"I spent 40 hours testing every AI tool that launched this month. Three of them scared me. Here's why."

[BODY — TOOL 1 — 0:08-0:18]
(Emotion: FASCINATED — gesturing)
"First: Devin 2.0. It doesn't just write code anymore — it deploys full applications, handles DevOps, and debugs in real-time. Junior developer roles? Gone."

[BODY — TOOL 2 — 0:18-0:28]
(Emotion: IMPRESSED — counting on fingers)
"Second: Claude Opus 4. It wrote an entire legal brief that passed bar-level review. Paralegals making $85K? This does it in 11 seconds."

[BODY — TOOL 3 — 0:28-0:40]
(Emotion: INTENSE — leaning in)
"Third — and this is the one that keeps me up at night — Runway Gen-4. Full cinematic video from a text prompt. Video editors, motion designers, VFX artists... the $200K roles are next."

[PIVOT — 0:40-0:48]
(Emotion: CONFIDENT — direct to camera)
"But here's what nobody tells you: the people who learn to COMMAND these tools will earn 10x more than those they replace."

[CTA — 0:48-0:60]
(Emotion: WARM + URGENT — pointing at camera)
"Subscribe and hit the bell — I'm dropping the exact blueprint to turn these AI tools into a $50K/month income stream. Don't sleep on this."`;

    let i = 0;
    setTitle(mockTitle);
    const interval = setInterval(() => {
      if (i < mockScript.length) {
        setScript((prev) => prev + mockScript[i]);
        i++;
      } else {
        clearInterval(interval);
        setGenerating(false);
      }
    }, 8);
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI Script Generator"
        subtitle="Powered by Anthropic Claude — generates viral scripts with emotion cues"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          <div className="card-base p-5 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-cyan" />
              <h3 className="text-sm font-semibold">Configuration</h3>
            </div>

            <div>
              <label className="text-[11px] mono text-slate-400 uppercase tracking-wider mb-1.5 block">Niche</label>
              <select
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full bg-surface-2 border border-white/5 rounded-lg px-3 py-2.5 text-sm focus:border-cyan/30 focus:outline-none transition-colors"
              >
                <option value="finance">Finance / AI</option>
                <option value="tech">Technology</option>
                <option value="legal">Legal / Compliance</option>
                <option value="saas">SaaS / B2B</option>
                <option value="crypto">Cryptocurrency</option>
                <option value="health">Health & Wellness</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] mono text-slate-400 uppercase tracking-wider mb-1.5 block">Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-surface-2 border border-white/5 rounded-lg px-3 py-2.5 text-sm focus:border-cyan/30 focus:outline-none transition-colors"
              >
                <option value="authoritative">Authoritative</option>
                <option value="conversational">Conversational</option>
                <option value="urgent">Urgent / FOMO</option>
                <option value="educational">Educational</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] mono text-slate-400 uppercase tracking-wider mb-1.5 block">Duration (seconds)</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-surface-2 border border-white/5 rounded-lg px-3 py-2.5 text-sm focus:border-cyan/30 focus:outline-none transition-colors"
              >
                <option value="30">30s — YouTube Short</option>
                <option value="60">60s — YouTube Short</option>
                <option value="180">3 min — Mid-form</option>
                <option value="480">8 min — Long-form</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-cyan text-void font-semibold text-sm hover:shadow-glow-cyan-strong transition-all disabled:opacity-50"
            >
              {generating ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate Script</>
              )}
            </button>
          </div>

          {/* AI Stack */}
          <div className="card-base p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-amber" />
              <h3 className="text-sm font-semibold">AI Engine Stack</h3>
            </div>
            <div className="space-y-2">
              {[
                { name: "Claude Opus 4", role: "Script Writer", color: "text-amber" },
                { name: "ElevenLabs v3", role: "Voice Synthesis", color: "text-cyan" },
                { name: "Higgsfield Soul", role: "Video / Avatar", color: "text-emerald" },
                { name: "Anthropic Vision", role: "Thumbnail Gen", color: "text-amber" },
              ].map((engine) => (
                <div key={engine.name} className="flex items-center justify-between p-2.5 rounded-lg bg-surface-2 border border-white/[0.03]">
                  <div>
                    <p className="text-xs font-medium">{engine.name}</p>
                    <p className="text-[10px] text-slate-500">{engine.role}</p>
                  </div>
                  <StatusDot status="active" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Output */}
        <div className="lg:col-span-2 card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan" />
              <h3 className="text-sm font-semibold">Generated Script</h3>
            </div>
            {script && (
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-lg hover:bg-surface-2 text-slate-400 hover:text-cyan transition-colors">
                  <Copy className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg hover:bg-surface-2 text-slate-400 hover:text-cyan transition-colors">
                  <Download className="w-4 h-4" />
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald/10 border border-emerald/20 text-emerald text-xs font-medium hover:bg-emerald/20 transition-colors">
                  <Send className="w-3 h-3" /> Send to Pipeline
                </button>
              </div>
            )}
          </div>

          {title && (
            <div className="mb-4 p-3 rounded-lg bg-amber-dim border border-amber/15">
              <span className="text-[10px] mono text-amber uppercase tracking-wider">Generated Title</span>
              <p className="text-sm font-semibold mt-1">{title}</p>
            </div>
          )}

          <div className="bg-surface-2 rounded-lg p-4 min-h-[400px] border border-white/[0.03] overflow-auto">
            {script ? (
              <pre className="text-sm mono text-slate-300 whitespace-pre-wrap leading-relaxed">{script}
                {generating && <span className="inline-block w-2 h-4 bg-cyan ml-0.5 animate-pulse" />}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-[360px] text-slate-500">
                <Brain className="w-10 h-10 mb-3 text-slate-600" />
                <p className="text-sm font-medium">No script generated yet</p>
                <p className="text-xs text-slate-600 mt-1">Configure and click Generate</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE: CHANNELS
   ───────────────────────────────────────────── */
function ChannelsPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Channel Manager"
        subtitle="Manage your 15-channel portfolio across high-CPM niches"
        action={
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface border border-white/10 text-sm font-medium hover:border-cyan/20 transition-colors">
            <Plus className="w-4 h-4" /> Add Channel
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Channels", value: "15", color: "text-cyan" },
          { label: "Active", value: "14", color: "text-emerald" },
          { label: "Avg RPM", value: "$32.60", color: "text-amber" },
          { label: "Total Subs", value: "1.27M", color: "text-cyan" },
        ].map((s) => (
          <div key={s.label} className="card-base p-4 text-center">
            <p className="text-[11px] mono text-slate-500 uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mono mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Channel cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHANNELS.map((ch, i) => (
          <motion.div
            key={ch.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="card-base card-hover p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold">{ch.name}</h3>
                  <StatusDot status={ch.status} />
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{ch.niche}</p>
              </div>
              <span className={`text-xs mono px-2 py-1 rounded capitalize ${
                ch.status === "active" ? "bg-emerald-dim text-emerald" :
                ch.status === "paused" ? "bg-amber-dim text-amber" :
                "bg-surface-2 text-slate-400"
              }`}>{ch.status}</span>
            </div>
            <div className="grid grid-cols-4 gap-3 mt-3">
              {[
                { label: "Subs", value: ch.subscribers },
                { label: "RPM", value: ch.rpm },
                { label: "Today", value: `${ch.videosToday} vids` },
                { label: "Rev 24h", value: ch.revenue24h },
              ].map((m) => (
                <div key={m.label}>
                  <p className="text-[10px] mono text-slate-500 uppercase">{m.label}</p>
                  <p className="text-sm font-semibold mono mt-0.5">{m.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE: ANALYTICS
   ───────────────────────────────────────────── */
function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Revenue Analytics"
        subtitle="Track earnings, views, and growth across all channels"
      />

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Monthly Revenue", value: "$147,200", change: "+18.3%", color: "text-emerald" },
          { label: "Monthly Views", value: "8.4M", change: "+12.7%", color: "text-cyan" },
          { label: "Avg RPM", value: "$32.60", change: "+4.1%", color: "text-amber" },
          { label: "Subscriber Growth", value: "+42.8K", change: "+9.2%", color: "text-cyan" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card-base p-4"
          >
            <p className="text-[11px] mono text-slate-500 uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mono mt-2 ${s.color}`}>{s.value}</p>
            <div className="flex items-center gap-1 mt-1.5">
              <ArrowUpRight className="w-3 h-3 text-emerald" />
              <span className="text-xs mono text-emerald">{s.change}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-base p-5"
        >
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald" /> Revenue Trend
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A3E" />
                <XAxis dataKey="day" tick={{ fill: "#64708D", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64708D", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`} />
                <Tooltip
                  contentStyle={{ background: "#0C0C18", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12 }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                />
                <Bar dataKey="revenue" fill="#00FF88" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card-base p-5"
        >
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-amber" /> Revenue by Niche
          </h3>
          <div className="h-56 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={NICHE_PIE}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {NICHE_PIE.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0C0C18", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12 }}
                  formatter={(value: number) => [`${value}%`, "Share"]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 shrink-0 pr-2">
              {NICHE_PIE.map((n) => (
                <div key={n.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: n.color }} />
                  <span className="text-xs text-slate-400">{n.name}</span>
                  <span className="text-xs mono text-slate-500 ml-auto">{n.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Views chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card-base p-5"
      >
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Eye className="w-4 h-4 text-cyan" /> Views Trend
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={REVENUE_DATA}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A3E" />
              <XAxis dataKey="day" tick={{ fill: "#64708D", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64708D", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: "#0C0C18", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12 }}
                formatter={(value: number) => [`${value.toLocaleString()}`, "Views"]}
              />
              <Area type="monotone" dataKey="views" stroke="#00E5FF" strokeWidth={2} fill="url(#viewsGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE: SETTINGS
   ───────────────────────────────────────────── */
function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <SectionHeader
        title="System Settings"
        subtitle="Configure API keys, automation rules, and system preferences"
      />

      {/* API Keys */}
      <div className="card-base p-5">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-4 h-4 text-amber" />
          <h3 className="text-sm font-semibold">API Keys</h3>
        </div>
        <div className="space-y-4">
          {[
            { label: "Anthropic (Claude)", placeholder: "sk-ant-api03-...", connected: true },
            { label: "ElevenLabs", placeholder: "xi-...", connected: true },
            { label: "Higgsfield", placeholder: "hf-...", connected: true },
            { label: "YouTube Data API", placeholder: "AIza...", connected: false },
          ].map((api) => (
            <div key={api.label}>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] mono text-slate-400 uppercase tracking-wider">{api.label}</label>
                <div className="flex items-center gap-1.5">
                  <StatusDot status={api.connected ? "active" : "error"} />
                  <span className={`text-[10px] mono ${api.connected ? "text-emerald" : "text-crimson"}`}>
                    {api.connected ? "Connected" : "Not connected"}
                  </span>
                </div>
              </div>
              <input
                type="password"
                placeholder={api.placeholder}
                defaultValue={api.connected ? "••••••••••••••••••••" : ""}
                className="w-full bg-surface-2 border border-white/5 rounded-lg px-3 py-2.5 text-sm mono focus:border-cyan/30 focus:outline-none transition-colors placeholder:text-slate-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Automation */}
      <div className="card-base p-5">
        <div className="flex items-center gap-2 mb-4">
          <RefreshCw className="w-4 h-4 text-cyan" />
          <h3 className="text-sm font-semibold">Automation Rules</h3>
        </div>
        <div className="space-y-4">
          {[
            { label: "Daily video generation", desc: "Auto-generate 3 videos per channel daily", enabled: true },
            { label: "Auto-publish", desc: "Publish immediately after rendering completes", enabled: true },
            { label: "SEO optimization", desc: "Auto-generate titles, descriptions, and tags", enabled: true },
            { label: "Thumbnail A/B testing", desc: "Generate 3 thumbnails and test CTR", enabled: false },
            { label: "Email notifications", desc: "Send daily revenue reports to email", enabled: false },
          ].map((rule) => (
            <div key={rule.label} className="flex items-center justify-between p-3 rounded-lg bg-surface-2 border border-white/[0.03]">
              <div>
                <p className="text-sm font-medium">{rule.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{rule.desc}</p>
              </div>
              <button
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  rule.enabled ? "bg-cyan" : "bg-surface-3"
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  rule.enabled ? "translate-x-[22px]" : "translate-x-0.5"
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule */}
      <div className="card-base p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-emerald" />
          <h3 className="text-sm font-semibold">Upload Schedule</h3>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div key={day} className="text-center">
              <p className="text-[10px] mono text-slate-500 mb-2">{day}</p>
              <div className="space-y-1">
                {["06:00", "12:00", "18:00"].map((time) => (
                  <div
                    key={time}
                    className="text-[10px] mono py-1.5 rounded bg-cyan-dim border border-cyan/10 text-cyan"
                  >
                    {time}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        className="flex items-center gap-2 px-6 py-3 rounded-lg bg-cyan text-void font-semibold text-sm hover:shadow-glow-cyan-strong transition-all"
      >
        {saved ? (
          <><CheckCircle2 className="w-4 h-4" /> Saved!</>
        ) : (
          <><Shield className="w-4 h-4" /> Save Configuration</>
        )}
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN: CONTROL CENTER
   ───────────────────────────────────────────── */
export default function ControlCenter() {
  const [page, setPage] = useState<Page>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [page]);

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <DashboardPage />;
      case "pipeline": return <PipelinePage />;
      case "generate": return <ScriptGeneratorPage />;
      case "channels": return <ChannelsPage />;
      case "analytics": return <AnalyticsPage />;
      case "settings": return <SettingsPage />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-void">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── SIDEBAR ── */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full flex flex-col
          bg-surface border-r border-white/[0.06]
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-[68px]" : "w-[240px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:relative
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-white/[0.06] shrink-0">
          <div className="w-8 h-8 rounded-lg bg-cyan-dim border border-cyan/20 flex items-center justify-center shadow-glow-cyan shrink-0">
            <Zap className="w-4 h-4 text-cyan" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-bold tracking-tight truncate">YT AutoEngine</p>
              <p className="text-[10px] mono text-slate-500 tracking-wider uppercase">v2.0 — live</p>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = page === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                  transition-all duration-200 group relative text-left
                  ${active
                    ? "bg-cyan-dim border-glow shadow-glow-cyan text-cyan"
                    : "text-slate-400 hover:text-white hover:bg-surface-2 border border-transparent"
                  }
                `}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-cyan rounded-r-full" />
                )}
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-cyan" : ""}`} />
                {!collapsed && (
                  <span className="text-sm font-medium truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Collapse */}
        <div className="hidden lg:flex px-2 pb-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg
              text-slate-500 hover:text-white hover:bg-surface-2 transition-colors text-xs"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 border-b border-white/[0.06] flex items-center justify-between px-4 lg:px-6 shrink-0 bg-void/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-surface-2 text-slate-400"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald animate-pulse-dot" />
              <span className="text-[11px] mono text-slate-500 uppercase tracking-widest">System Active</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-white/5">
              <span className="text-[10px] mono text-slate-500 uppercase tracking-wider">UTC</span>
              <span className="text-sm mono text-cyan font-semibold tabular-nums">{clock}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-dim border border-emerald/15">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald" />
              <span className="text-xs font-medium text-emerald">All Systems Go</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 grid-bg">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
