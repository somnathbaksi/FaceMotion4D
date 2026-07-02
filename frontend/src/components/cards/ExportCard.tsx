import { Braces, Box, Download, FileArchive, Film, Triangle } from "lucide-react";
import type { ProjectResults } from "../../types";
import { exportUrl, resolveAsset } from "../../api/client";

const formats = [
  { key: "obj", label: "OBJ", icon: Box },
  { key: "ply", label: "PLY", icon: Triangle },
  { key: "json", label: "JSON", icon: Braces },
  { key: "csv", label: "CSV", icon: FileArchive },
  { key: "mp4", label: "MP4", icon: Film }
];

export function ExportCard({ projectId, results }: { projectId?: string; results?: ProjectResults }) {
  return (
    <section className="glass-panel rounded-lg p-4">
      <div className="mb-4 card-title"><span className="icon-badge">5</span> Export Results</div>
      <div className="mb-4 grid grid-cols-5 gap-2 max-sm:grid-cols-3">
        {formats.map((format) => {
          const Icon = format.icon;
          const url = resolveAsset(results?.files[format.key]);
          return (
            <a
              key={format.key}
              className={`rounded-md border px-2 py-3 text-center text-xs transition ${url ? "border-cyan-400/30 bg-slate-900/70 text-white hover:border-cyan-300" : "pointer-events-none border-slate-700 bg-slate-950/60 text-slate-500"}`}
              href={url}
              download
            >
              <Icon className="mx-auto mb-2 h-6 w-6" />
              {format.label}
            </a>
          );
        })}
      </div>
      <div className="mb-3">
        <div className="mb-1 text-xs text-slate-400">Output Directory</div>
        <div className="truncate rounded-md border border-sky-400/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
          backend/storage/projects/{projectId ?? "project_id"}/exports
        </div>
      </div>
      <a className={`gradient-button w-full ${projectId ? "" : "pointer-events-none opacity-50"}`} href={projectId ? exportUrl(projectId) : "#"}>
        <Download className="h-5 w-5" /> Export Project ZIP
      </a>
    </section>
  );
}
