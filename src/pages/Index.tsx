import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain, Shield, Users, Wifi, Globe, Bell, MessageSquare, BarChart3,
  ArrowRight, Heart, Stethoscope, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedCounter from "@/components/AnimatedCounter";
import SectionWrapper from "@/components/SectionWrapper";

const features = [
  { icon: Brain, title: "AI Symptom Analysis", desc: "Advanced AI models analyze symptoms for preliminary diagnosis" },
  { icon: Shield, title: "Risk Detection", desc: "Instant risk level classification — Low, Medium, or High" },
  { icon: Users, title: "Patient Records", desc: "Secure digital records accessible anytime, anywhere" },
  { icon: Wifi, title: "Offline Mode", desc: "Works without internet — syncs when connected" },
  { icon: Globe, title: "Local Languages", desc: "Support for regional languages for rural accessibility" },
  { icon: Bell, title: "Doctor Alerts", desc: "Automatic alerts to nearest doctors for high-risk cases" },
];

const testimonials = [
  { name: "Dr. Priya Sharma", role: "District Health Officer", text: "HealthAI has transformed how we deliver care in remote villages. The AI diagnosis tool saves us hours." },
  { name: "Rajesh Kumar", role: "Community Health Worker", text: "Even without internet, I can use the app to check patient symptoms. It's truly life-changing." },
  { name: "Dr. Anita Desai", role: "Pediatrician", text: "The risk detection system caught a critical case early. This technology is the future of rural health." },
];

const stats = [
  { value: 15000, suffix: "+", label: "Patients Served" },
  { value: 98, suffix: "%", label: "Diagnosis Accuracy" },
  { value: 120, suffix: "+", label: "Villages Covered" },
  { value: 50, suffix: "+", label: "Partner Doctors" },
];

export default function Index() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative gradient-hero-bg min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1s" }} />
        </div>

        <div className="container mx-auto px-4 pt-24 pb-16 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 glass-card rounded-full px-4 py-1.5 text-sm font-medium">
                <span className="h-2 w-2 rounded-full gradient-bg animate-pulse" />
                AI-Powered Healthcare Platform
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                AI-Powered{" "}
                <span className="gradient-text">Rural Healthcare</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Smart preliminary diagnosis system for faster, affordable healthcare access. Bridging the gap between rural communities and quality medical care.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild className="gradient-bg text-primary-foreground border-0 rounded-full px-8 h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                  <Link to="/diagnosis">
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full px-8 h-12 text-base font-semibold border-border/50 hover:bg-accent">
                  <Link to="/features">Learn More</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                <div className="absolute inset-0 gradient-bg rounded-3xl opacity-20 blur-2xl" />
                <div className="glass-card rounded-3xl p-8 space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="gradient-bg rounded-xl p-2"><Stethoscope className="h-6 w-6 text-primary-foreground" /></div>
                    <div>
                      <p className="font-display font-semibold">AI Diagnosis Engine</p>
                      <p className="text-xs text-muted-foreground">Processing patient data...</p>
                    </div>
                    <div className="ml-auto h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                  </div>
                  {["Analyzing symptoms...", "Checking risk factors...", "Generating diagnosis..."].map((text, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.3 }}
                      className="flex items-center gap-3 bg-muted/50 rounded-xl p-3"
                    >
                      <div className="h-2 w-2 rounded-full gradient-bg" />
                      <span className="text-sm">{text}</span>
                      <span className="ml-auto text-xs text-primary font-medium">{(i + 1) * 33}%</span>
                    </motion.div>
                  ))}
                  <div className="flex items-center gap-2 pt-2">
                    <Heart className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium">Confidence: 96.4%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <SectionWrapper className="py-16 border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center space-y-1">
                <div className="text-3xl md:text-4xl gradient-text">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </SectionWrapper>

      {/* Features Preview */}
      <SectionWrapper className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Powerful <span className="gradient-text">Features</span>
            </h2>
            <p className="text-muted-foreground">
              Everything rural healthcare workers need to deliver quality care, powered by AI.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card-hover rounded-2xl p-6 space-y-3"
              >
                <div className="gradient-bg rounded-xl w-12 h-12 flex items-center justify-center">
                  <f.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link to="/features">See All Features <ChevronRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </SectionWrapper>

      {/* Testimonials */}
      <SectionWrapper className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-12">
            Trusted by <span className="gradient-text">Healthcare Professionals</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card-hover rounded-2xl p-6 space-y-4"
              >
                <p className="text-sm text-muted-foreground italic">"{t.text}"</p>
                <div>
                  <p className="font-display font-semibold">{t.name}</p>
                  <p className="text-xs text-primary">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </SectionWrapper>
    </div>
  );
}
