import { StatusBadge } from "@/components/shared/status-badge";

const ROWS = [
  { keyword: "ai workflow automation", volume: "8,100", difficulty: "Medium", rank: "—" },
  { keyword: "workflow builder for teams", volume: "1,900", difficulty: "Low", rank: "12" },
  { keyword: "ai agent platform", volume: "5,400", difficulty: "High", rank: "—" },
];

export function SeoPreviewVisual() {
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-3 py-2 font-medium">Keyword</th>
              <th className="px-3 py-2 font-medium">Volume</th>
              <th className="px-3 py-2 font-medium">Difficulty</th>
              <th className="px-3 py-2 font-medium">Rank</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {ROWS.map((row) => (
              <tr key={row.keyword}>
                <td className="px-3 py-2 font-medium text-neutral-800">{row.keyword}</td>
                <td className="px-3 py-2 text-neutral-500">{row.volume}</td>
                <td className="px-3 py-2 text-neutral-500">{row.difficulty}</td>
                <td className="px-3 py-2 text-neutral-500">{row.rank}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge label="SEO Strategist agent" tone="purple" />
        <StatusBadge label="Google Search Console" tone="success" />
        <StatusBadge label="WordPress" tone="info" />
      </div>
    </div>
  );
}
