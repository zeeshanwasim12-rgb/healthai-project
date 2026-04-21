import { motion } from "framer-motion";
import {
  Brain, Shield, Users, Wifi, Globe, Bell, MessageSquare, BarChart3
} from "lucide-react";
import SectionWrapper from "@/components/SectionWrapper";

const features = [
  { icon: Brain, title: "AI Symptom Diagnosis", desc: "Our advanced AI engine analyzes patient symptoms using trained medical models to provide preliminary diagnoses with confidence scores.", color: "from-blue-500 to-cyan-500" },
  { icon: Shield, title: "Risk Level Detection", desc: "Automatically classifies patients into Low, Medium, or High risk categories with color-coded indicators for quick triage.", color: "from-teal-500 to-emerald-500" },
  { icon: Users, title: "Patient History Records", desc: "Comprehensive digital patient records with full history tracking, searchable database, and export capabilities.", color: "from-indigo-500 to-blue-500" },
  { icon: Wifi, title: "Offline Mode Support", desc: "Full functionality without internet. All data syncs automatically when connectivity is restored.", color: "from-violet-500 to-purple-500" },
  { icon: Globe, title: "Local Language Support", desc: "Interface and voice support in 12+ regional languages including Hindi, Tamil, Bengali, and more.", color: "from-orange-500 to-amber-500" },
  { icon: Bell, title: "Doctor Referral Alerts", desc: "Instant push notifications and SMS alerts to nearby registered doctors when high-risk cases are detected.", color: "from-red-500 to-pink-500" },
  { icon: MessageSquare, title: "Smart Follow-up Questions", desc: "AI dynamically generates relevant follow-up questions based on initial symptoms for more accurate diagnosis.", color: "from-cyan-500 to-teal-500" },
  { icon: BarChart3, title: "Analytics Dashboard", desc: "Real-time analytics with disease trends, patient demographics, and regional health insights for administrators.", color: "from-emerald-500 to-green-500" },
];

export default function Features() {
  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4">
        <SectionWrapper className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 glass-card rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <span className="h-2 w-2 rounded-full gradient-bg" />
            Platform Capabilities
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Advanced <span className="gradient-text">Features</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Built for rural healthcare workers — every feature designed to save time, improve accuracy, and save lives.
          </p>
        </SectionWrapper>

        <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card-hover rounded-2xl p-8 space-y-4 group"
            >
              <div className={`bg-gradient-to-br ${f.color} rounded-2xl w-14 h-14 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className="h-7 w-7 text-white" />
              </div>
              <h3 className="font-display font-bold text-xl">{f.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
