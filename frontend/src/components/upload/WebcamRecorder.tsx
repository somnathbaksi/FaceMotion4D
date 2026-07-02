import { Camera, Circle, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface WebcamRecorderProps {
  onRecorded: (file: File) => Promise<void>;
}

export function WebcamRecorder({ onRecorded }: WebcamRecorderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);

  async function openCamera() {
    const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    setStream(media);
    if (videoRef.current) videoRef.current.srcObject = media;
  }

  function start() {
    if (!stream) return;
    chunksRef.current = [];
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => chunksRef.current.push(event.data);
    recorder.onstop = async () => {
      setBusy(true);
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      const file = new File([blob], `webcam-${Date.now()}.webm`, { type: "video/webm" });
      try {
        await onRecorded(file);
      } finally {
        setBusy(false);
      }
    };
    recorder.start();
    setRecording(true);
  }

  function stop() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  return (
    <div className="glass-panel rounded-lg p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="card-title"><Camera className="h-5 w-5 text-cyan-300" /> Webcam Recording</div>
        <button className="status-chip" onClick={openCamera}>Open Camera</button>
      </div>
      <video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full rounded-md bg-black object-cover" />
      <div className="mt-3 flex gap-2">
        <button className="gradient-button" disabled={!stream || recording || busy} onClick={start}>
          <Circle className="h-4 w-4" /> Record
        </button>
        <button className="status-chip" disabled={!recording} onClick={stop}>
          <Square className="h-4 w-4" /> Stop
        </button>
      </div>
    </div>
  );
}
