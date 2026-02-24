"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Files, Settings, Lock, Shield } from "lucide-react";

const navItems = [
  { href: "/dashboard",          label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/files",    label: "Files",     icon: Files },
  { href: "/dashboard/settings", label: "Settings",  icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 flex flex-col border-r"
      style={{ background: "#0B0F19", borderColor: "#1A2338" }}>
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: "#1A2338" }}>
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
            <Lock className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-black text-white tracking-tight">
            Cloud<span style={{ color: "#00F0FF" }}>Lockr</span>
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);

          return (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={isActive
                ? { background: "linear-gradient(135deg,rgba(122,92,255,0.2),rgba(255,60,247,0.1))", color: "#C7D0E0", border: "1px solid rgba(122,92,255,0.3)" }
                : { color: "#8B9BB4", border: "1px solid transparent" }}>
              <item.icon className="w-4 h-4 shrink-0" style={isActive ? { color: "#7A5CFF" } : {}} />
              {item.label}
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "#7A5CFF" }} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom badge */}
      <div className="p-4 border-t" style={{ borderColor: "#1A2338" }}>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border"
          style={{ background: "rgba(0,240,255,0.05)", borderColor: "rgba(0,240,255,0.15)" }}>
          <Shield className="w-4 h-4 shrink-0" style={{ color: "#00F0FF" }} />
          <div>
            <p className="text-xs font-semibold" style={{ color: "#00F0FF" }}>IAM Protected</p>
            <p className="text-xs" style={{ color: "#8B9BB4" }}>End-to-end secured</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
