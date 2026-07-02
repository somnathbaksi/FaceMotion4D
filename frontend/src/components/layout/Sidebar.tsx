import { Box, Download, Grid2X2, Settings, Target, Upload, Video, Waypoints } from "lucide-react";
import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "Dashboard", icon: Grid2X2 },
  { to: "/upload", label: "Upload", icon: Upload },
  { to: "/reconstruction", label: "Reconstruction", icon: Box },
  { to: "/tracking", label: "Tracking", icon: Target },
  { to: "/viewer", label: "3D Viewer", icon: Waypoints },
  { to: "/export", label: "Export", icon: Download },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  return (
    <aside className="glass-panel fixed inset-y-0 left-0 z-20 flex w-[238px] flex-col rounded-r-lg px-4 py-5 max-lg:hidden">
      <div className="mb-10 flex flex-col items-center text-center">
        <div className="relative mb-3 grid h-24 w-24 place-items-center rounded-full border border-cyan-300/30 bg-cyan-400/5">
          <Waypoints className="h-14 w-14 text-cyan-300" strokeWidth={1.4} />
          <div className="absolute inset-3 rounded-full border border-violet-400/40" />
        </div>
        <div className="text-xl font-bold">FaceMotion<span className="text-violet-400">4D</span></div>
        <div className="mt-1 text-xs leading-5 text-slate-400">4D Face Reconstruction<br />from Video</div>
      </div>

      <nav className="space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  "flex items-center gap-3 rounded-md border px-4 py-3 text-sm transition",
                  isActive
                    ? "border-violet-400/70 bg-violet-500/15 text-white shadow-purple"
                    : "border-transparent text-slate-300 hover:border-cyan-400/20 hover:bg-slate-800/60"
                ].join(" ")
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="neon-border rounded-lg bg-slate-950/70 p-4">
          <div className="flex items-center gap-3">
            <Video className="h-6 w-6 text-cyan-300" />
            <div>
              <div className="font-semibold">Privacy First</div>
              <div className="text-xs leading-5 text-slate-300">Runs Locally<br />No Cloud Required</div>
            </div>
          </div>
        </div>
        <div className="rounded-md border border-slate-700/70 px-3 py-2 text-xs text-slate-300">
          v1.0.0 <span className="mx-2 text-slate-500">|</span> MediaPipe CPU
        </div>
      </div>
    </aside>
  );
}
