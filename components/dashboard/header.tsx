"use client";

import { signOut } from "next-auth/react";
import { LogOut, User } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  user: { name: string; email: string; role: string };
}

export function Header({ user }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="h-16 border-b px-6 flex items-center justify-between shrink-0"
      style={{ background: "#0B0F19", borderColor: "#1A2338" }}>
      <div />
      <div className="relative">
        <button onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 transition-colors"
          style={{ border: "1px solid transparent" }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = "#1A2338")}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = "transparent")}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
            <span className="text-xs font-bold text-white">
              {user.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-sm font-medium text-white leading-none">{user.name}</p>
            <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>{user.role}</p>
          </div>
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 mt-2 w-56 rounded-xl shadow-2xl z-20 py-1 border"
              style={{ background: "#0F1525", borderColor: "#1A2338" }}>
              <div className="px-4 py-3 border-b" style={{ borderColor: "#1A2338" }}>
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>{user.email}</p>
              </div>
              <a href="/dashboard/settings"
                className="flex items-center gap-2 px-4 py-2.5 text-sm transition-colors"
                style={{ color: "#C7D0E0" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#162035")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                <User className="w-4 h-4" style={{ color: "#7A5CFF" }} />
                Profile Settings
              </a>
              <button onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors"
                style={{ color: "#FF3CF7" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#162035")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
