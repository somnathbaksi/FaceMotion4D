import { CheckCircle2, Clapperboard, Play, RotateCcw } from "lucide-react";
import type { VideoMetadata } from "../../types";
import { VideoUploader } from "../upload/VideoUploader";

interface InputVideoCardProps {
  filename?: string;
  videoUrl?: string;
  metadata?: VideoMetadata;
  busy: boolean;
  onUpload: (file: File) => Promise<void>;
  onProcess: () => Promise<void>;
}

export function InputVideoCard({ filename, videoUrl, metadata, busy, onUpload, onProcess }: InputVideoCardProps) {
  return (
    <section className="glass-panel rounded-lg p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="card-title"><span className="icon-badge">1</span> Input Video</div>
        <div className="max-w-[220px] truncate text-xs text-slate-300">{filename ?? "No video loaded"}</div>
      </div>
      <div className="grid grid-cols-[1fr_160px] gap-3 max-xl:grid-cols-1">
        <div>
          {videoUrl ? (
            <video src={videoUrl} controls className="aspect-video w-full rounded-md bg-black object-cover" />
          ) : (
            <div className="grid aspect-video w-full place-items-center rounded-md bg-slate-950/90 text-slate-500">
              <Clapperboard className="h-12 w-12" />
            </div>
          )}
          <div className="mt-3">
            <VideoUploader onUpload={onUpload} />
          </div>
        </div>
        <div className="rounded-lg border border-sky-400/10 bg-slate-950/60 p-4 text-sm text-slate-300">
          {metadata ? (
            <div className="space-y-3">
              <Metric label="Resolution" value={metadata.resolution} />
              <Metric label="FPS" value={metadata.fps.toFixed(2)} />
              <Metric label="Duration" value={`${metadata.duration.toFixed(2)}s`} />
              <Metric label="Frames" value={metadata.frames.toString()} />
              <Metric label="Format" value={metadata.format} />
              <Metric label="Size" value={`${metadata.size_mb} MB`} />
            </div>
          ) : (
            <div className="text-slate-500">Upload an MP4, MOV, AVI, or WEBM file to inspect metadata locally.</div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-sky-400/10 bg-slate-950/50 px-3 py-2">
        <div className="flex items-center gap-2 text-sm text-green-400">
          {metadata ? <CheckCircle2 className="h-4 w-4" /> : <RotateCcw className="h-4 w-4 text-slate-500" />}
          {metadata ? "Video loaded successfully" : "Waiting for local video"}
        </div>
        <button className="gradient-button" disabled={!metadata || busy} onClick={() => void onProcess()}>
          <Play className="h-4 w-4" /> {busy ? "Processing" : "Start Processing"}
        </button>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-medium text-slate-100">{value}</div>
    </div>
  );
}
