import { Box, Maximize2, RotateCw } from "lucide-react";
import type { Point3D, ProjectResults } from "../../types";
import { FaceMeshViewer } from "../viewer/FaceMeshViewer";

interface ReconstructionCardProps {
  results?: ProjectResults;
}

export function ReconstructionCard({ results }: ReconstructionCardProps) {
  const points: Point3D[] = (results?.landmarks_sample ?? []).map((landmark) => ({
    x: (landmark.x - 0.5) * 2,
    y: (0.5 - landmark.y) * 2,
    z: -landmark.z * 2
  }));

  return (
    <section className="glass-panel rounded-lg p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="card-title"><span className="icon-badge">2</span> 3D Face Reconstruction</div>
        <div className="text-xs text-slate-300">Model: {results?.mesh.model ?? "FM4D-MVP v1.0"}</div>
      </div>
      <div className="relative h-[420px] overflow-hidden rounded-md border border-sky-400/10 bg-black/60 max-xl:h-[340px]">
        <FaceMeshViewer points={points} />
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button className="status-chip !p-2" title="Auto rotate"><RotateCw className="h-4 w-4" /></button>
          <button className="status-chip !p-2" title="Fit view"><Maximize2 className="h-4 w-4" /></button>
        </div>
        <div className="absolute bottom-3 right-3 rounded-md border border-cyan-400/20 bg-slate-950/80 px-3 py-2 text-right">
          <div className="text-xs text-slate-400">Vertex Count</div>
          <div className="font-semibold text-cyan-300">{(results?.mesh.vertex_count ?? 468).toLocaleString()}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-md border border-sky-400/10 bg-slate-950/50 px-3 py-2 text-sm text-cyan-300">
        <Box className="h-4 w-4" />
        {results ? "Reconstruction complete from MediaPipe landmarks" : "Ready for offline MVP reconstruction"}
      </div>
    </section>
  );
}
