import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

interface VideoUploaderProps {
  onUpload: (file: File) => Promise<void>;
}

export function VideoUploader({ onUpload }: VideoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function submit(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      await onUpload(file);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="rounded-lg border border-dashed border-sky-400/30 bg-slate-950/50 p-5 text-center transition hover:border-cyan-300/70"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void submit(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept=".mp4,.mov,.avi,.webm,video/*"
        onChange={(event) => void submit(event.target.files?.[0])}
      />
      <UploadCloud className="mx-auto mb-2 h-9 w-9 text-slate-300" />
      <button className="font-medium text-white" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? "Uploading..." : "Upload Sequence / Video"}
      </button>
      <div className="mt-1 text-xs text-slate-400">Drag and drop a video file or click to browse</div>
    </div>
  );
}
