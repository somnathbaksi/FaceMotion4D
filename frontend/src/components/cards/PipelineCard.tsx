import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import type { PipelineStep, ProjectStatus } from "../../types";

const fallbackSteps: PipelineStep[] = [
  { id: 1, name: "Face Detection", subtitle: "MediaPipe Face Mesh", status: "pending", time_taken: "--:--" },
  { id: 2, name: "Frame Extraction", subtitle: "OpenCV selected frames", status: "pending", time_taken: "--:--" },
  { id: 3, name: "Depth Estimation", subtitle: "Pseudo-depth map", status: "pending", time_taken: "--:--" },
  { id: 4, name: "Canonical Coordinates", subtitle: "Normalized landmark space", status: "pending", time_taken: "--:--" },
  { id: 5, name: "Dense Tracking", subtitle: "468 temporal landmarks", status: "pending", time_taken: "--:--" },
  { id: 6, name: "4D Reconstruction", subtitle: "Point cloud export", status: "pending", time_taken: "--:--" }
];

export function PipelineCard({ status }: { status?: ProjectStatus }) {
  const steps = status?.steps?.length ? status.steps : fallbackSteps;
  const progress = status?.progress ?? 0;

  return (
    <section className="glass-panel rounded-lg p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="card-title text-purple-300">Processing Pipeline</div>
        <div className="flex items-center gap-2 text-xs text-green-400"><span className="h-2 w-2 rounded-full bg-green-400" /> Local Ready</div>
      </div>
      <div className="space-y-2">
        {steps.map((step) => (
          <div key={step.id} className="rounded-lg border border-sky-400/10 bg-slate-950/50 px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <StatusIcon step={step} />
                <div>
                  <div className="text-sm font-medium">{step.name}</div>
                  <div className="text-xs text-slate-400">{step.message ?? step.subtitle}</div>
                </div>
              </div>
              <div className="text-right text-xs">
                <div className={step.status === "completed" ? "text-green-400" : step.status === "processing" ? "text-cyan-300" : step.status === "error" ? "text-red-300" : "text-slate-400"}>
                  {step.status}
                </div>
                <div className="text-slate-500">{step.time_taken}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs">
          <span className="text-slate-300">Overall Progress</span>
          <span className="font-semibold text-cyan-300">{progress}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-800">
          <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </section>
  );
}

function StatusIcon({ step }: { step: PipelineStep }) {
  if (step.status === "completed") return <CheckCircle2 className="h-6 w-6 text-green-400" />;
  if (step.status === "processing") return <Loader2 className="h-6 w-6 animate-spin text-cyan-300" />;
  if (step.status === "error") return <XCircle className="h-6 w-6 text-red-300" />;
  return <Circle className="h-6 w-6 text-slate-500" />;
}
