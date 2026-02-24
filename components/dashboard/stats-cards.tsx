import { Files, Database } from "lucide-react";

interface StatsCardsProps {
  totalFiles: number;
  totalBackups: number;
}

export function StatsCards({ totalFiles, totalBackups }: StatsCardsProps) {
  const cards = [
    { label: "Total Files", value: totalFiles.toString(),   icon: Files,    accent: "#00F0FF", sub: "Active files" },
    { label: "Backups",     value: totalBackups.toString(), icon: Database, accent: "#7A5CFF", sub: "Completed backups" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl p-5 border"
          style={{ background: "#0F1525", borderColor: "#1A2338" }}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-sm" style={{ color: "#8B9BB4" }}>{card.label}</p>
              <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
            </div>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center border"
              style={{ background: `${card.accent}12`, borderColor: `${card.accent}25` }}>
              <card.icon className="w-4 h-4" style={{ color: card.accent }} />
            </div>
          </div>
          <p className="text-xs" style={{ color: "#8B9BB4" }}>{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
