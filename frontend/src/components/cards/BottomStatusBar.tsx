import { Activity, Cpu } from "lucide-react";
import type { ProjectStatus } from "../../types";

export function BottomStatusBar({ status }: { status?: ProjectStatus }) {
  return (
    <footer className="glass-panel mt-4 grid grid-cols-8 items-center gap-3 rounded-lg px-5 py-3 text-xs text-slate-300 max-xl:grid-cols-2">
      <Metric label="Model" value="FM4D-MVP" />
      <Metric label="Precision" value="FP32 CPU" />
      <Metric label="Device" value="OpenCV" />
      <Metric label="Backend" value="FastAPI" />
      <Metric label="Progress" value={`${status?.progress ?? 0}%`} />
      <Metric label="State" value={status?.state ?? "pending"} />
      <div className="col-span-2 flex items-center gap-3 max-xl:col-span-2">
        <Activity className="h-4 w-4 text-cyan-300" />
        <div className="h-8 flex-1 overflow-hidden rounded bg-slate-950/70">
          <div className="h-full w-full bg-[linear-gradient(90deg,transparent_0%,rgba(0,212,255,.12)_45%,rgba(0,212,255,.45)_50%,transparent_55%)]" />
        </div>
        <Cpu className="h-5 w-5 text-blue-300" />
      </div>
    </footer>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-slate-500">{label}</div>
      <div className="font-medium text-slate-100">{value}</div>
    </div>
  );
}
