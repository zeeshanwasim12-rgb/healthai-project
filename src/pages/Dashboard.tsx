import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Users, AlertTriangle, AlertCircle, CheckCircle,
  Search, TrendingUp, Activity, Calendar
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AnimatedCounter from "@/components/AnimatedCounter";
import SectionWrapper from "@/components/SectionWrapper";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

interface RecentRow {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  disease: string;
  risk: "Low" | "Medium" | "High";
  date: string;
  created_at: string;
}

const riskBadge = (risk: string) => {
  const cls = risk === "High" ? "risk-badge-high" : risk === "Medium" ? "risk-badge-medium" : "risk-badge-low";
  return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>{risk}</span>;
};

// Bar chart driven by real per-day diagnosis counts
function MiniChart({ buckets }: { buckets: { label: string; date: string; count: number }[] }) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  return (
    <div className="flex items-end gap-1.5 h-32">
      {buckets.map((b, i) => {
        const h = (b.count / max) * 100;
        return (
          <motion.div
            key={b.date}
            initial={{ height: 0 }}
            animate={{ height: `${Math.max(h, b.count > 0 ? 6 : 2)}%` }}
            transition={{ delay: i * 0.04, duration: 0.4 }}
            title={`${b.date}: ${b.count} diagnosis${b.count === 1 ? "" : "es"}`}
            className={`flex-1 rounded-t-md transition-opacity ${
              b.count > 0 ? "gradient-bg opacity-80 hover:opacity-100" : "bg-muted hover:bg-muted-foreground/20"
            }`}
          />
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [totalPatients, setTotalPatients] = useState(0);
  const [counts, setCounts] = useState({ High: 0, Medium: 0, Low: 0 });
  const [recent, setRecent] = useState<RecentRow[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      setLoading(true);
      const [{ count: pCount }, { data: diags }] = await Promise.all([
        supabase.from("patients").select("*", { count: "exact", head: true }),
        supabase
          .from("diagnoses")
          .select("id, disease, risk, created_at, patients(name, age, gender)")
          .order("created_at", { ascending: false }),
      ]);
      if (!active) return;
      setTotalPatients(pCount ?? 0);
      const c = { High: 0, Medium: 0, Low: 0 } as Record<"High"|"Medium"|"Low", number>;
      const rows: RecentRow[] = (diags ?? []).map((d: any) => {
        if (d.risk in c) c[d.risk as "High"|"Medium"|"Low"]++;
        return {
          id: d.id,
          name: d.patients?.name ?? "Unknown",
          age: d.patients?.age ?? null,
          gender: d.patients?.gender ?? null,
          disease: d.disease,
          risk: d.risk,
          date: new Date(d.created_at).toISOString().slice(0, 10),
          created_at: d.created_at,
        };
      });
      setCounts(c);
      setRecent(rows);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [user]);

  const statCards = useMemo(() => [
    { label: "Total Patients", value: totalPatients, icon: Users, className: "gradient-bg text-primary-foreground" },
    { label: "High Risk", value: counts.High, icon: AlertTriangle, className: "bg-red-500/10 text-red-600 dark:text-red-400" },
    { label: "Medium Risk", value: counts.Medium, icon: AlertCircle, className: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
    { label: "Low Risk", value: counts.Low, icon: CheckCircle, className: "bg-green-500/10 text-green-600 dark:text-green-400" },
  ], [totalPatients, counts]);

  const totalDiag = counts.High + counts.Medium + counts.Low;
  const pct = (n: number) => (totalDiag > 0 ? Math.round((n / totalDiag) * 100) : 0);
  const riskDist = [
    { label: "Low Risk", pct: pct(counts.Low), cls: "bg-green-500" },
    { label: "Medium Risk", pct: pct(counts.Medium), cls: "bg-orange-500" },
    { label: "High Risk", pct: pct(counts.High), cls: "bg-red-500" },
  ];

  const filtered = recent.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "All" || p.risk === filter;
    return matchSearch && matchFilter;
  });

  // Daily buckets for the last 14 days
  const dailyBuckets = useMemo(() => {
    const days = 14;
    const buckets: { label: string; date: string; count: number }[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      buckets.push({
        label: d.toLocaleDateString(undefined, { day: "numeric" }),
        date: d.toISOString().slice(0, 10),
        count: 0,
      });
    }
    const idx = new Map(buckets.map((b, i) => [b.date, i]));
    for (const r of recent) {
      const k = r.created_at.slice(0, 10);
      const i = idx.get(k);
      if (i !== undefined) buckets[i].count++;
    }
    return buckets;
  }, [recent]);

  const totalInWindow = dailyBuckets.reduce((s, b) => s + b.count, 0);
  const firstLabel = dailyBuckets[0]?.date.slice(5);
  const lastLabel = dailyBuckets[dailyBuckets.length - 1]?.date.slice(5);

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4">
        <SectionWrapper>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground mb-8">Overview of patient data and health metrics</p>
        </SectionWrapper>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-2 ${s.className}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <TrendingUp className="h-3 w-3 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-display font-bold">
                  {loading ? <Skeleton className="h-7 w-16" /> : <AnimatedCounter target={s.value} />}
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-semibold">Patient Visits</h3>
                <p className="text-xs text-muted-foreground">
                  Last 14 days · {totalInWindow} diagnos{totalInWindow === 1 ? "is" : "es"}
                </p>
              </div>
              <Activity className="h-5 w-5 text-primary" />
            </div>
            {loading ? (
              <Skeleton className="h-32 w-full rounded-md" />
            ) : (
              <>
                <MiniChart buckets={dailyBuckets} />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>{firstLabel}</span>
                  <span>{lastLabel}</span>
                </div>
              </>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-semibold">Risk Distribution</h3>
                <p className="text-xs text-muted-foreground">Current patients</p>
              </div>
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div className="space-y-4">
              {riskDist.map((r) => (
                <div key={r.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{r.label}</span>
                    <span className="font-semibold">{r.pct}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${r.pct}%` }}
                      transition={{ duration: 1 }}
                      className={`h-full rounded-full ${r.cls}`}
                    />
                  </div>
                </div>
              ))}
              {totalDiag === 0 && !loading && (
                <p className="text-xs text-muted-foreground text-center pt-2">No diagnoses yet</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Patient Records */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h3 className="font-display font-semibold text-lg">Recent Patient Records</h3>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patients..."
                  className="pl-9 rounded-full bg-muted/50 border-0"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-1">
                {["All", "High", "Medium", "Low"].map((f) => (
                  <Button
                    key={f}
                    variant={filter === f ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setFilter(f)}
                    className={`rounded-full text-xs ${filter === f ? "gradient-bg text-primary-foreground border-0" : ""}`}
                  >
                    {f}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Name</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Age</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">Gender</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Diagnosis</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Risk</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={7} className="py-6"><Skeleton className="h-6 w-full" /></td></tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={7} className="py-8 text-center text-muted-foreground text-sm">No records yet. Run a diagnosis to get started.</td></tr>
                )}
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-border/30 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-2 font-mono text-xs text-muted-foreground">{p.id.slice(0, 8)}</td>
                    <td className="py-3 px-2 font-medium">{p.name}</td>
                    <td className="py-3 px-2 hidden sm:table-cell">{p.age}</td>
                    <td className="py-3 px-2 hidden md:table-cell">{p.gender}</td>
                    <td className="py-3 px-2">{p.disease}</td>
                    <td className="py-3 px-2">{riskBadge(p.risk)}</td>
                    <td className="py-3 px-2 hidden lg:table-cell text-muted-foreground">{p.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
