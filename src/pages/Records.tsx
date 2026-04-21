import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Download, FileText, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import SectionWrapper from "@/components/SectionWrapper";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

type Risk = "Low" | "Medium" | "High";

interface RecordRow {
  id: string;
  patient_id: string;
  name: string;
  age: number | null;
  gender: string | null;
  disease: string;
  risk: Risk;
  date: string;
  confidence: number;
}

const riskBadge = (risk: string) => {
  const cls = risk === "High" ? "risk-badge-high" : risk === "Medium" ? "risk-badge-medium" : "risk-badge-low";
  return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>{risk}</span>;
};

export default function Records() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("diagnoses")
        .select("id, patient_id, disease, risk, confidence, created_at, patients ( name, age, gender )")
        .order("created_at", { ascending: false });

      if (error) {
        toast.error("Failed to load records", { description: error.message });
        setLoading(false);
        return;
      }

      const rows: RecordRow[] = (data ?? []).map((d: any) => ({
        id: d.id,
        patient_id: d.patient_id,
        name: d.patients?.name ?? "Unknown",
        age: d.patients?.age ?? null,
        gender: d.patients?.gender ?? null,
        disease: d.disease,
        risk: d.risk,
        date: new Date(d.created_at).toISOString().slice(0, 10),
        confidence: d.confidence,
      }));
      setRecords(rows);
      setLoading(false);
    };
    load();
  }, [user]);

  const filtered = records.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      r.name.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.disease.toLowerCase().includes(q);
    const matchRisk = riskFilter === "all" || r.risk === riskFilter;
    return matchSearch && matchRisk;
  });

  const exportCSV = () => {
    const csv = ["ID,Name,Age,Gender,Diagnosis,Risk,Date,Confidence"]
      .concat(
        filtered.map(
          (r) => `${r.id},${r.name},${r.age ?? ""},${r.gender ?? ""},${r.disease},${r.risk},${r.date},${r.confidence}%`,
        ),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "patient_records.csv";
    a.click();
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4">
        <SectionWrapper>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Patient Records</h1>
          <p className="text-muted-foreground mb-8">Complete history of all patient diagnoses</p>
        </SectionWrapper>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, ID or diagnosis..."
                  className="pl-9 rounded-full bg-muted/50 border-0"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-32 rounded-full bg-muted/50 border-0">
                  <Filter className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risks</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={exportCSV}>
                <Download className="h-4 w-4 mr-1.5" /> Export CSV
              </Button>
              <Button variant="outline" className="rounded-full">
                <FileText className="h-4 w-4 mr-1.5" /> Export PDF
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Patient</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Age</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">Gender</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Diagnosis</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Risk</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">Confidence</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-border/30">
                        <td colSpan={8} className="py-3 px-2">
                          <Skeleton className="h-6 w-full" />
                        </td>
                      </tr>
                    ))
                  : filtered.map((r) => (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-3 px-2 font-mono text-xs text-muted-foreground">{r.id.slice(0, 8)}</td>
                        <td className="py-3 px-2 font-medium">{r.name}</td>
                        <td className="py-3 px-2 hidden sm:table-cell">{r.age ?? "—"}</td>
                        <td className="py-3 px-2 hidden md:table-cell">{r.gender ?? "—"}</td>
                        <td className="py-3 px-2">{r.disease}</td>
                        <td className="py-3 px-2">{riskBadge(r.risk)}</td>
                        <td className="py-3 px-2 hidden lg:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full rounded-full gradient-bg" style={{ width: `${r.confidence}%` }} />
                            </div>
                            <span className="text-xs">{r.confidence}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-2 hidden lg:table-cell text-muted-foreground">{r.date}</td>
                      </motion.tr>
                    ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                {records.length === 0
                  ? "No records yet. Run a diagnosis and save it to get started."
                  : "No records match your filters."}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
