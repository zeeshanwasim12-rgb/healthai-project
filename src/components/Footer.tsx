import { Activity, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-display font-bold text-lg">
              <div className="gradient-bg rounded-lg p-1.5">
                <Activity className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="gradient-text">HealthAI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              AI-powered healthcare platform for rural communities. Making quality healthcare accessible to everyone.
            </p>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <Link to="/features" className="hover:text-primary transition-colors">Features</Link>
              <Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
              <Link to="/diagnosis" className="hover:text-primary transition-colors">Diagnosis</Link>
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-4">Resources</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span className="hover:text-primary transition-colors cursor-pointer">Documentation</span>
              <span className="hover:text-primary transition-colors cursor-pointer">API Reference</span>
              <span className="hover:text-primary transition-colors cursor-pointer">Privacy Policy</span>
              <span className="hover:text-primary transition-colors cursor-pointer">Terms of Service</span>
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-4">Contact</h4>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> hello@ruralmed.dev</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +91 88251 42798</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> MIT ADT University Pune, India</div>
            </div>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-border/50 text-center text-sm text-muted-foreground">
          &copy; 2026 Rural-Med. All rights reserved. Built with &#10084;&#65039; for rural healthcare.
        </div>
      </div>
    </footer>
  );
}
