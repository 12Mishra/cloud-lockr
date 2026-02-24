import { formatDateTime } from "@/lib/utils";
import { Upload, Download, Database, RefreshCw, Trash2, User, GitBranch } from "lucide-react";

const actionConfig: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  FILE_UPLOADED:        { label: "Uploaded file",        icon: Upload,    color: "#00F0FF" },
  FILE_DOWNLOADED:      { label: "Downloaded file",      icon: Download,  color: "#7A5CFF" },
  FILE_BACKED_UP:       { label: "Backed up file",       icon: Database,  color: "#FF3CF7" },
  FILE_REPLICATED:      { label: "Replicated file",      icon: RefreshCw, color: "#00F0FF" },
  FILE_DELETED:         { label: "Deleted file",         icon: Trash2,    color: "#ff6b6b" },
  FILE_VERSION_UPLOADED:{ label: "New version uploaded", icon: GitBranch, color: "#7A5CFF" },
  FILE_UPDATED:         { label: "Updated file",         icon: Upload,    color: "#C7D0E0" },
  USER_REGISTERED:      { label: "Account created",      icon: User,      color: "#00F0FF" },
};

interface Activity {
  id: string;
  action: string;
  resource: string;
  details: unknown;
  createdAt: Date;
}

export function RecentActivity({ activities }: { activities: Activity[] }) {
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: "#1A2338" }}>
        <h3 className="font-semibold text-white">Recent Activity</h3>
        <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>Your latest actions</p>
      </div>
      <div className="divide-y" style={{ borderColor: "#1A2338" }}>
        {activities.length === 0 ? (
          <div className="p-8 text-center text-sm" style={{ color: "#8B9BB4" }}>
            No activity yet. Start by uploading a file.
          </div>
        ) : (
          activities.map((activity) => {
            const config = actionConfig[activity.action] || { label: activity.action, icon: Upload, color: "#8B9BB4" };
            const Icon = config.icon;
            const details = activity.details as Record<string, string> | null;

            return (
              <div key={activity.id} className="px-5 py-3.5 flex items-center gap-3 border-b last:border-b-0"
                style={{ borderColor: "#1A2338" }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${config.color}12`, border: `1px solid ${config.color}20` }}>
                  <Icon className="w-3.5 h-3.5" style={{ color: config.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white">
                    {config.label}
                    {details?.fileName && (
                      <span className="font-normal truncate" style={{ color: "#8B9BB4" }}>
                        {" "}— {details.fileName as string}
                      </span>
                    )}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>
                    {formatDateTime(activity.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
