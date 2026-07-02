import { Thermometer } from "lucide-react";
import type { ProjectResults } from "../../types";
import { resolveAsset } from "../../api/client";

export function DepthMapCard({ results }: { results?: ProjectResults }) {
  const depth = results?.depth;
  const heatmap = resolveAsset(results?.files.depth_png);

  return (
    <section className="glass-panel rounded-lg p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="card-title"><span className="icon-badge">4</span> Depth Map</div>
        <span className="status-chip">Colormap: Turbo</span>
      </div>
      <div className="relative overflow-hidden rounded-md border border-sky-400/10 bg-slate-950">
        {heatmap ? (
          <img src={heatmap} alt="Pseudo-depth heatmap" className="aspect-[16/9] w-full object-cover" />
        ) : (
          <div className="grid aspect-[16/9] place-items-center bg-[radial-gradient(circle,#ef4444_0%,#22d3ee_45%,#312e81_80%)] text-white/80">
            Pseudo-depth heatmap appears after processing
          </div>
        )}
        <div className="absolute right-4 top-6 flex h-40 flex-col justify-between border border-slate-300/30 bg-gradient-to-t from-blue-700 via-cyan-400 to-red-500 px-2 py-2 text-sm">
          <span>Near</span>
          <span>Far</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-4 rounded-md border border-sky-400/10 bg-slate-950/50 max-sm:grid-cols-2">
        <Metric label="Min Depth" value={depth?.min_depth ?? 0} />
        <Metric label="Max Depth" value={depth?.max_depth ?? 0} />
        <Metric label="Mean Depth" value={depth?.mean_depth ?? 0} />
        <div className="metric-card">
          <div className="flex justify-center text-slate-400"><Thermometer className="h-4 w-4" /></div>
          <div className="text-lg font-semibold text-cyan-300">{(depth?.estimated_error ?? 2.5).toFixed(1)}%</div>
          <div className="text-xs text-slate-500">Est. Error</div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric-card">
      <div className="text-lg font-semibold text-cyan-300">{value.toFixed(3)}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}
