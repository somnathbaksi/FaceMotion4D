import { InputVideoCard } from "../components/cards/InputVideoCard";
import { WebcamRecorder } from "../components/upload/WebcamRecorder";
import type { AppState } from "../types";

interface UploadPageProps {
  state: AppState;
  busy: boolean;
  onUpload: (file: File, webcam?: boolean) => Promise<void>;
  onProcess: () => Promise<void>;
}

export function UploadPage({ state, busy, onUpload, onProcess }: UploadPageProps) {
  return (
    <div className="grid grid-cols-[1.3fr_0.9fr] gap-4 max-xl:grid-cols-1">
      <InputVideoCard
        filename={state.filename}
        videoUrl={state.videoUrl}
        metadata={state.metadata}
        busy={busy}
        onUpload={(file) => onUpload(file)}
        onProcess={onProcess}
      />
      <WebcamRecorder onRecorded={(file) => onUpload(file, true)} />
    </div>
  );
}
