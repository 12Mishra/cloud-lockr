"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, User, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordChecks = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Registration failed."); }
      else { toast.success("Account created! Please sign in."); router.push("/login"); }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder:text-[#8B9BB4] focus:outline-none transition-all";
  const inputStyle = { background: "#0D1220", border: "1px solid #1A2338" };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#0B0F19" }}>
      <div className="fixed top-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[160px] pointer-events-none"
        style={{ background: "rgba(255,60,247,0.05)" }} />
      <div className="fixed bottom-1/4 left-1/4 w-[400px] h-[400px] rounded-full blur-[140px] pointer-events-none"
        style={{ background: "rgba(122,92,255,0.06)" }} />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
              <Lock className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-black text-white">
              Cloud<span style={{ color: "#00F0FF" }}>Lockr</span>
            </span>
          </Link>
          <p className="mt-2 text-sm" style={{ color: "#8B9BB4" }}>Create your account — it&apos;s free</p>
        </div>

        <div className="rounded-2xl p-8 border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-lg p-3 text-sm border"
                style={{ background: "rgba(255,60,60,0.08)", borderColor: "rgba(255,60,60,0.2)", color: "#ff6b6b" }}>
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}

            {[
              { label: "Full Name",     icon: User,  type: "text",     key: "name",            placeholder: "John Doe" },
              { label: "Email Address", icon: Mail,  type: "email",    key: "email",           placeholder: "you@example.com" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>{field.label}</label>
                <div className="relative">
                  <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
                  <input type={field.type} value={form[field.key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    placeholder={field.placeholder} required className={inputClass} style={inputStyle} />
                </div>
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
                <input type={showPassword ? "text" : "password"} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password" required className={inputClass + " pr-12"} style={inputStyle} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#8B9BB4" }}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {Object.entries(passwordChecks).map(([key, passes]) => (
                    <div key={key} className="flex items-center gap-1 text-xs"
                      style={{ color: passes ? "#00F0FF" : "#8B9BB4" }}>
                      <CheckCircle className="w-3 h-3" />
                      {key === "length" ? "8+ chars" : key === "uppercase" ? "Uppercase" : key === "lowercase" ? "Lowercase" : "Number"}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
                <input type="password" value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Repeat your password" required className={inputClass} style={inputStyle} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: "#8B9BB4" }}>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold" style={{ color: "#7A5CFF" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
