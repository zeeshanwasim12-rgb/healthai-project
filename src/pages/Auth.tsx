import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Stethoscope, Mail, Lock } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";

const authSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email address" }).max(255),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }).max(100),
});

export default function Auth() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname || "/dashboard";

  useEffect(() => {
    if (user && !authLoading) navigate(from, { replace: true });
  }, [user, authLoading, navigate, from]);

  const handleSubmit = async (mode: "signin" | "signup") => {
    const validation = authSchema.safeParse({ email, password });
    if (!validation.success) {
      toast({ title: "Invalid input", description: validation.error.errors[0].message, variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: validation.data.email,
          password: validation.data.password,
          options: { emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (error) throw error;
        toast({ title: "Account created", description: "You're now signed in." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: validation.data.email,
          password: validation.data.password,
        });
        if (error) throw error;
        toast({ title: "Welcome back" });
      }
    } catch (err: any) {
      const msg = err?.message?.includes("already registered")
        ? "This email is already registered. Please sign in instead."
        : err?.message?.includes("Invalid login")
        ? "Invalid email or password."
        : err?.message || "Something went wrong";
      toast({ title: "Authentication failed", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card rounded-3xl p-8"
      >
        <div className="text-center mb-8">
          <div className="inline-flex gradient-bg rounded-2xl p-3 mb-4">
            <Stethoscope className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="font-display text-2xl font-bold">Welcome to HealthAI</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to access the clinician portal</p>
        </div>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          {(["signin", "signup"] as const).map((mode) => (
            <TabsContent key={mode} value={mode} className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm"><Mail className="h-3.5 w-3.5 text-primary" /> Email</Label>
                <Input
                  type="email"
                  placeholder="you@clinic.org"
                  className="rounded-xl bg-muted/50 border-0"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm"><Lock className="h-3.5 w-3.5 text-primary" /> Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  className="rounded-xl bg-muted/50 border-0"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button
                onClick={() => handleSubmit(mode)}
                disabled={loading}
                className="w-full gradient-bg text-primary-foreground border-0 rounded-xl h-11 font-semibold"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {mode === "signin" ? "Sign In" : "Create Account"}
              </Button>
            </TabsContent>
          ))}
        </Tabs>
      </motion.div>
    </div>
  );
}
