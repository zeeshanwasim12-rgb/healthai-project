import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Calendar, Thermometer, Heart, Wind, Upload, X, ImageIcon,
  AlertTriangle, CheckCircle, AlertCircle, Brain, Loader2, Stethoscope, Save
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SectionWrapper from "@/components/SectionWrapper";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

const symptomOptions = [
  "Fever", "Cough", "Headache", "Fatigue", "Nausea", "Vomiting",
  "Diarrhea", "Body Pain", "Sore Throat", "Chest Pain", "Breathlessness",
  "Loss of Appetite", "Dizziness", "Rash", "Joint Pain", "Abdominal Pain",
];

interface DiagnosisResult {
  disease: string;
  confidence: number;
  risk: "Low" | "Medium" | "High";
  action: string;
  emergency: boolean;
}

export default function Diagnosis() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", age: "", gender: "", temp: "", pulse: "", oxygen: "" });
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const steps = ["Analyzing symptoms...", "Cross-referencing medical data...", "Computing risk factors...", "Generating diagnosis..."];

  const toggleSymptom = (s: string) => {
    setSymptoms((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const fileToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = reject;
      r.readAsDataURL(file);
    });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast({ title: "Image too large", description: "Please upload an image under 8 MB.", variant: "destructive" });
      return;
    }
    setImageFile(file);
    setImageDataUrl(await fileToDataUrl(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setImageDataUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setSaved(false);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev >= steps.length - 1 ? prev : prev + 1));
    }, 700);

    try {
      const { data, error } = await supabase.functions.invoke("ai-diagnose", {
        body: {
          name: form.name,
          age: form.age ? parseInt(form.age) : null,
          gender: form.gender || null,
          symptoms,
          temperature: form.temp ? parseFloat(form.temp) : null,
          pulse: form.pulse ? parseInt(form.pulse) : null,
          oxygen: form.oxygen ? parseInt(form.oxygen) : null,
          imageDataUrl,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setLoadingStep(steps.length - 1);
      setResult(data as DiagnosisResult);
    } catch (err: any) {
      const msg = err?.message || "AI diagnosis failed. Please try again.";
      toast({ title: "Diagnosis failed", description: msg, variant: "destructive" });
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleSaveRecord = async () => {
    if (!user || !result) return;
    setSaving(true);
    try {
      const { data: patient, error: pErr } = await supabase
        .from("patients")
        .insert({
          user_id: user.id,
          name: form.name,
          age: form.age ? parseInt(form.age) : null,
          gender: form.gender || null,
        })
        .select()
        .single();
      if (pErr) throw pErr;

      let image_url: string | null = null;
      if (imageFile) {
        const ext = imageFile.name.split(".").pop() || "jpg";
        const path = `${user.id}/${patient.id}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("diagnosis-images")
          .upload(path, imageFile, { contentType: imageFile.type, upsert: false });
        if (upErr) throw upErr;
        image_url = path;
      }

      const { error: dErr } = await supabase.from("diagnoses").insert({
        user_id: user.id,
        patient_id: patient.id,
        symptoms,
        temperature: form.temp ? parseFloat(form.temp) : null,
        pulse: form.pulse ? parseInt(form.pulse) : null,
        oxygen: form.oxygen ? parseInt(form.oxygen) : null,
        disease: result.disease,
        confidence: result.confidence,
        risk: result.risk,
        action: result.action,
        emergency: result.emergency,
        image_url,
      });
      if (dErr) throw dErr;

      setSaved(true);
      toast({ title: "Record saved", description: `${form.name}'s diagnosis saved to your records.` });
    } catch (err: any) {
      toast({ title: "Failed to save", description: err.message || "Unknown error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const RiskIcon = result?.risk === "High" ? AlertTriangle : result?.risk === "Medium" ? AlertCircle : CheckCircle;
  const riskCls = result?.risk === "High" ? "risk-high" : result?.risk === "Medium" ? "risk-medium" : "risk-low";
  const riskBg = result?.risk === "High" ? "risk-badge-high" : result?.risk === "Medium" ? "risk-badge-medium" : "risk-badge-low";

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <SectionWrapper className="text-center mb-10">
          <div className="inline-flex items-center gap-2 glass-card rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Brain className="h-4 w-4 text-primary" />
            AI-Powered Diagnosis
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Patient Diagnosis</h1>
          <p className="text-muted-foreground">Enter patient details for AI-assisted preliminary diagnosis</p>
        </SectionWrapper>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form */}
          <motion.form
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleSubmit}
            className="lg:col-span-3 glass-card rounded-2xl p-6 md:p-8 space-y-6"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm"><User className="h-3.5 w-3.5 text-primary" /> Patient Name</Label>
                <Input placeholder="Full name" className="rounded-xl bg-muted/50 border-0" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm"><Calendar className="h-3.5 w-3.5 text-primary" /> Age</Label>
                <Input type="number" placeholder="Age" className="rounded-xl bg-muted/50 border-0" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm">Gender</Label>
              <Select onValueChange={(v) => setForm({ ...form, gender: v })}>
                <SelectTrigger className="rounded-xl bg-muted/50 border-0"><SelectValue placeholder="Select gender" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm mb-3 block">Symptoms (select all that apply)</Label>
              <div className="flex flex-wrap gap-2">
                {symptomOptions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSymptom(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      symptoms.includes(s)
                        ? "gradient-bg text-primary-foreground shadow-md"
                        : "bg-muted/70 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-xs"><Thermometer className="h-3 w-3 text-primary" /> Temp (°F)</Label>
                <Input type="number" step="0.1" placeholder="98.6" className="rounded-xl bg-muted/50 border-0" value={form.temp} onChange={(e) => setForm({ ...form, temp: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-xs"><Heart className="h-3 w-3 text-primary" /> Pulse</Label>
                <Input type="number" placeholder="72" className="rounded-xl bg-muted/50 border-0" value={form.pulse} onChange={(e) => setForm({ ...form, pulse: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-xs"><Wind className="h-3 w-3 text-primary" /> SpO2 (%)</Label>
                <Input type="number" placeholder="98" className="rounded-xl bg-muted/50 border-0" value={form.oxygen} onChange={(e) => setForm({ ...form, oxygen: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm">
                <Upload className="h-3.5 w-3.5 text-primary" /> Clinical Photo (optional)
              </Label>
              {imageDataUrl ? (
                <div className="relative rounded-xl overflow-hidden bg-muted/50 border border-border/50">
                  <img src={imageDataUrl} alt="Patient clinical photo preview" className="w-full max-h-48 object-contain" />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 bg-background/80 hover:bg-background rounded-full p-1.5 shadow"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="px-3 py-2 text-xs text-muted-foreground flex items-center gap-1.5">
                    <ImageIcon className="h-3 w-3" />
                    {imageFile?.name} · sent to AI for visual analysis
                  </div>
                </div>
              ) : (
                <Input type="file" accept="image/*" onChange={handleImageChange} className="rounded-xl bg-muted/50 border-0" />
              )}
              <p className="text-[11px] text-muted-foreground">Photos of rashes, wounds, eyes, throat, etc. help the AI refine its assessment.</p>
            </div>

            <Button
              type="submit"
              disabled={loading || !form.name || symptoms.length === 0}
              className="w-full gradient-bg text-primary-foreground border-0 rounded-xl h-12 text-base font-semibold shadow-lg shadow-primary/25"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Stethoscope className="h-5 w-5 mr-2" />}
              {loading ? "Analyzing..." : "Run AI Diagnosis"}
            </Button>
          </motion.form>

          {/* Result Panel */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-card rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="gradient-bg rounded-xl p-2"><Brain className="h-5 w-5 text-primary-foreground" /></div>
                    <div>
                      <p className="font-display font-semibold">AI Engine</p>
                      <p className="text-xs text-muted-foreground">Processing...</p>
                    </div>
                  </div>
                  {steps.map((step, i) => (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0.3 }}
                      animate={{ opacity: i <= loadingStep ? 1 : 0.3 }}
                      className="flex items-center gap-3 bg-muted/50 rounded-xl p-3"
                    >
                      {i <= loadingStep ? (
                        i < loadingStep ? <CheckCircle className="h-4 w-4 text-green-500 shrink-0" /> : <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                      )}
                      <span className="text-sm">{step}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {result && !loading && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {result.emergency && (
                    <motion.div
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-start gap-3"
                    >
                      <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-display font-bold text-red-600 dark:text-red-400">⚠ Emergency Warning</p>
                        <p className="text-sm text-red-600/80 dark:text-red-400/80">This patient requires immediate medical attention. Contact nearest hospital.</p>
                      </div>
                    </motion.div>
                  )}

                  <div className="glass-card rounded-2xl p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="gradient-bg rounded-xl p-2"><Brain className="h-5 w-5 text-primary-foreground" /></div>
                      <div>
                        <p className="font-display font-bold">AI Diagnosis Result</p>
                        <p className="text-xs text-muted-foreground">For {form.name}, Age {form.age}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Possible Disease</p>
                        <p className="font-display font-bold text-lg">{result.disease}</p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Confidence</p>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${result.confidence}%` }}
                              transition={{ duration: 1 }}
                              className="h-full rounded-full gradient-bg"
                            />
                          </div>
                          <span className="font-display font-bold text-primary">{result.confidence}%</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
                        <div className="flex items-center gap-2">
                          <RiskIcon className={`h-5 w-5 ${riskCls}`} />
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${riskBg}`}>{result.risk} Risk</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Recommended Action</p>
                        <p className="text-sm bg-muted/50 rounded-xl p-3">{result.action}</p>
                      </div>

                      <Button
                        onClick={handleSaveRecord}
                        disabled={saving || saved}
                        className="w-full gradient-bg text-primary-foreground border-0 rounded-xl h-11 font-semibold"
                      >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : saved ? <CheckCircle className="h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        {saved ? "Saved to Records" : saving ? "Saving..." : "Save to Records"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {!loading && !result && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card rounded-2xl p-8 text-center space-y-3"
                >
                  <Stethoscope className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="font-display font-semibold text-muted-foreground">No Diagnosis Yet</p>
                  <p className="text-sm text-muted-foreground/70">Fill in the patient form and submit to get an AI-powered diagnosis.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
