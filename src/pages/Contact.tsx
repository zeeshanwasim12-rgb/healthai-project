import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Mail, Phone, MapPin, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import SectionWrapper from "@/components/SectionWrapper";

export default function Contact() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  const contactInfo = [
    { icon: Mail, label: "Email", value: "hello@ruralmed.dev" },
    { icon: Phone, label: "Phone", value: "+91 88251 42798" },
    { icon: MapPin, label: "Office", value: "MIT ADT University Pune, India" },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <SectionWrapper className="text-center mb-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Get in <span className="gradient-text">Touch</span>
          </h1>
          <p className="text-muted-foreground">Have questions? We'd love to hear from you.</p>
        </SectionWrapper>

        <div className="grid md:grid-cols-5 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-2 space-y-6"
          >
            {contactInfo.map((c) => (
              <div key={c.label} className="glass-card-hover rounded-2xl p-5 flex items-center gap-4">
                <div className="gradient-bg rounded-xl p-3">
                  <c.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{c.label}</p>
                  <p className="font-medium">{c.value}</p>
                </div>
              </div>
            ))}
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleSubmit}
            className="md:col-span-3 glass-card rounded-2xl p-6 md:p-8 space-y-5"
          >
            <div className="space-y-2">
              <Label className="text-sm">Name</Label>
              <Input placeholder="Your full name" className="rounded-xl bg-muted/50 border-0" required />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Email</Label>
              <Input type="email" placeholder="you@example.com" className="rounded-xl bg-muted/50 border-0" required />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Message</Label>
              <Textarea placeholder="Tell us how we can help..." className="rounded-xl bg-muted/50 border-0 min-h-[120px]" required />
            </div>
            <Button
              type="submit"
              className="w-full gradient-bg text-primary-foreground border-0 rounded-xl h-12 text-base font-semibold shadow-lg shadow-primary/25"
              disabled={sent}
            >
              {sent ? <><CheckCircle className="h-5 w-5 mr-2" /> Message Sent!</> : <><Send className="h-5 w-5 mr-2" /> Send Message</>}
            </Button>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
