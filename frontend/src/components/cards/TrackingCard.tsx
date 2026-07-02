import { Activity, SkipBack, SkipForward } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";
import type { ProjectResults } from "../../types";
import { resolveAsset } from "../../api/client";

export function TrackingCard({ results, videoUrl }: { results?: ProjectResults; videoUrl?: string }) {
  const tracking = results?.tracking;
  const series = (tracking?.confidence_series?.length ? tracking.confidence_series : [82, 91, 88, 94, 96, 93, 95, 97]).map((value, index) => ({
    index,
    confidence: value
  }));
  const preview = resolveAsset(results?.files.mp4) ?? videoUrl;

  return (
    <section className="glass-panel rounded-lg p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="card-title"><span className="icon-badge">3</span> Facial Tracking</div>
        <div className="text-right">
          <div className="text-xs text-slate-400">Tracking Confidence</div>
          <div className="text-xl font-semibold text-green-400">{(tracking?.confidence ?? 0).toFixed(1)}%</div>
        </div>
      </div>
      <div className="grid grid-cols-[1.2fr_0.8fr] gap-3 max-xl:grid-cols-1">
        <div>
          {preview ? (
            <video src={preview} controls className="aspect-video w-full rounded-md bg-black object-cover" />
          ) : (
            <div className="grid aspect-video place-items-center rounded-md bg-slate-950/80 text-slate-500">
              Landmark preview appears after processing
            </div>
          )}
          <div className="mt-3 flex items-center gap-3 text-slate-400">
            <SkipBack className="h-4 w-4" />
            <Activity className="h-4 w-4 text-cyan-300" />
            <SkipForward className="h-4 w-4" />
            <div className="h-1 flex-1 rounded-full bg-slate-800">
              <div className="h-1 w-2/3 rounded-full bg-cyan-400" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-24 rounded-md border border-sky-400/10 bg-slate-950/50 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="confidence" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <YAxis domain={[0, 100]} hide />
                <Tooltip contentStyle={{ background: "#0a1220", border: "1px solid rgba(0,212,255,.2)", color: "#fff" }} />
                <Area dataKey="confidence" stroke="#00d4ff" fill="url(#confidence)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <Metric label="Landmarks" value={(tracking?.landmarks ?? 468).toString()} />
          <Metric label="Tracked Frames" value={`${tracking?.tracked_frames ?? 0} / ${tracking?.total_frames ?? 0}`} />
          <Metric label="Lost Frames" value={`${tracking?.lost_frames ?? 0}`} />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-slate-800 pb-2 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="font-medium text-slate-100">{value}</span>
    </div>
  );
}
