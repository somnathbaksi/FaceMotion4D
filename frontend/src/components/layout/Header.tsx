import { Cpu, Info, MemoryStick, ShieldCheck } from "lucide-react";

interface HeaderProps {
  ready: boolean;
}

export function Header({ ready }: HeaderProps) {
  return (
    <header className="mb-4 flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
      <div className="flex items-center gap-4">
        <h1 className="text-4xl font-semibold tracking-normal max-md:text-3xl">
          FaceMotion<span className="text-violet-400">4D</span>
        </h1>
        <span className="status-chip border-cyan-400/30 text-cyan-300">
          <span className="h-2 w-2 rounded-full bg-cyan-300" />
          Offline Mode
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="status-chip"><Cpu className="h-4 w-4" /> CPU / MediaPipe</span>
        <span className="status-chip"><MemoryStick className="h-4 w-4" /> Local RAM</span>
        <span className="status-chip"><Info className="h-4 w-4" /> MVP v1.0</span>
        <span className={`status-chip ${ready ? "text-green-400" : "text-amber-300"}`}>
          <ShieldCheck className="h-4 w-4" />
          {ready ? "All Systems Ready" : "Backend Pending"}
        </span>
      </div>
    </header>
  );
}
