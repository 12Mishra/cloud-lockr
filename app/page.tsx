import Link from "next/link";
import { Shield, Cloud, GitBranch, RefreshCw, Database, Lock, ArrowRight, CheckCircle, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: "#0B0F19" }}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-[#1A2338]"
        style={{ background: "rgba(11,15,25,0.88)", backdropFilter: "blur(14px)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
                <Lock className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                Cloud<span style={{ color: "#00F0FF" }}>Lockr</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-sm transition-colors" style={{ color: "#8B9BB4" }}>
                Sign In
              </Link>
              <Link href="/register" className="text-sm font-semibold px-5 py-2 rounded-lg text-white"
                style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute top-10 left-1/3 w-[500px] h-[500px] rounded-full blur-[140px] pointer-events-none"
          style={{ background: "rgba(122,92,255,0.07)" }} />
        <div className="absolute top-16 right-1/4 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none"
          style={{ background: "rgba(0,240,255,0.05)" }} />

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm mb-8 border"
            style={{ background: "rgba(122,92,255,0.1)", borderColor: "rgba(122,92,255,0.25)", color: "#7A5CFF" }}>
            <Zap className="w-3.5 h-3.5" />
            Secure Cloud IAM Solution
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-white mb-6 leading-[1.05] tracking-tight">
            Enterprise-Grade<br />
            <span className="gradient-text">Cloud Storage</span>
          </h1>

          <p className="text-xl mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: "#8B9BB4" }}>
            CloudLockr delivers secure identity access management with intelligent backup,
            cross-region replication, and full file versioning — all from a unified dashboard.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-white transition-all hover:scale-105 hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
              Start Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold transition-colors border"
              style={{ background: "rgba(255,255,255,0.03)", borderColor: "#1A2338", color: "#C7D0E0" }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Cloud Tiers */}
      <section className="py-16 px-4 border-t border-[#1A2338]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-3">Multi-Cloud Support</h2>
          <p className="mb-10" style={{ color: "#8B9BB4" }}>Works across IaaS, PaaS, and SaaS deployment models.</p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "IaaS", desc: "Raw infrastructure — S3, EC2, VPC",       color: "#00F0FF" },
              { label: "PaaS", desc: "Managed platform — Vercel, Railway, RDS", color: "#7A5CFF" },
              { label: "SaaS", desc: "Ready-to-use — this very application",    color: "#FF3CF7" },
            ].map((tier) => (
              <div key={tier.label} className="neon-border rounded-2xl p-6 text-center">
                <div className="text-4xl font-black mb-2" style={{ color: tier.color }}>{tier.label}</div>
                <p className="text-xs mt-2 leading-relaxed" style={{ color: "#8B9BB4" }}>{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Secure Your Data?</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            {["No credit card required", "5GB free storage", "Full versioning"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm" style={{ color: "#8B9BB4" }}>
                <CheckCircle className="w-4 h-4 shrink-0" style={{ color: "#00F0FF" }} />
                {item}
              </div>
            ))}
          </div>
          <Link href="/register"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-lg text-white transition-all hover:scale-105 hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
            Create Free Account <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1A2338] py-8 px-4 text-center text-sm" style={{ color: "#8B9BB4" }}>
        <div className="flex items-center justify-center gap-2 mb-1">
          <Lock className="w-4 h-4" style={{ color: "#7A5CFF" }} />
          <span className="text-white font-semibold">CloudLockr</span>
        </div>
        <p>Secure Identity Access Management &amp; Cloud Storage</p>
      </footer>
    </div>
  );
}
