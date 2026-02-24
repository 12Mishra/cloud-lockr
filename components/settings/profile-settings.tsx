"use client";

import { useState } from "react";
import { User, Mail, Lock, Shield, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ProfileSettingsProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export function ProfileSettings({ user }: ProfileSettingsProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      toast.success("Profile updated successfully!");
      router.refresh();
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to change password");
    } finally {
      setSavingPassword(false);
    }
  }

  const inputClass = "w-full rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none transition";
  const inputStyle = { background: "#0D1220", border: "1px solid #1A2338" };

  return (
    <div className="space-y-6">
      {/* Account Info */}
      <div className="rounded-2xl p-6 border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4" style={{ color: "#7A5CFF" }} />
          <h3 className="font-semibold text-white">Profile Information</h3>
        </div>

        {/* Account Badge */}
        <div className="flex items-center gap-3 rounded-xl p-3 mb-5 border"
          style={{ background: "rgba(13,18,32,0.8)", borderColor: "#1A2338" }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}>
            <span className="text-sm font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Shield className="w-3 h-3" style={{ color: "#7A5CFF" }} />
              <span className="text-xs" style={{ color: "#8B9BB4" }}>{user.role}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
              <input
                value={user.email}
                disabled
                className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm cursor-not-allowed"
                style={{ background: "rgba(13,18,32,0.5)", border: "1px solid rgba(26,35,56,0.5)", color: "#8B9BB4" }}
              />
            </div>
            <p className="text-xs mt-1" style={{ color: "#8B9BB4" }}>Email cannot be changed.</p>
          </div>

          <button
            type="submit"
            disabled={savingProfile || name === user.name}
            className="text-white px-5 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
          >
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="rounded-2xl p-6 border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="flex items-center gap-2 mb-5">
          <Lock className="w-4 h-4" style={{ color: "#7A5CFF" }} />
          <h3 className="font-semibold text-white">Change Password</h3>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>Current Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 8 chars)"
                minLength={8}
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>Confirm New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className={inputClass}
                style={inputStyle}
              />
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Passwords do not match
              </p>
            )}
            {confirmPassword && newPassword === confirmPassword && newPassword.length >= 8 && (
              <p className="text-xs mt-1 flex items-center gap-1" style={{ color: "#00F0FF" }}>
                <CheckCircle className="w-3 h-3" /> Passwords match
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={savingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword}
            className="text-white px-5 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
          >
            {savingPassword ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>

      {/* Security Info */}
      <div className="rounded-2xl p-6 border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4" style={{ color: "#7A5CFF" }} />
          <h3 className="font-semibold text-white">Security</h3>
        </div>
        <div className="space-y-3">
          {[
            { label: "Authentication", value: "JWT Session (30 days)" },
            { label: "Password Hashing", value: "bcrypt (12 rounds)" },
            { label: "File Transfer", value: "AWS Presigned URLs (1 hour)" },
            { label: "Account Role", value: user.role },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between py-2 border-b last:border-0"
              style={{ borderColor: "#1A2338" }}>
              <span className="text-sm" style={{ color: "#8B9BB4" }}>{item.label}</span>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" style={{ color: "#00F0FF" }} />
                <span className="text-sm text-white">{item.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
