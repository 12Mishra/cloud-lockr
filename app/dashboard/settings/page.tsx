import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProfileSettings } from "@/components/settings/profile-settings";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your account preferences and security.</p>
      </div>
      <ProfileSettings
        user={{
          id: session!.user.id,
          name: session!.user.name,
          email: session!.user.email,
          role: session!.user.role,
        }}
      />
    </div>
  );
}
