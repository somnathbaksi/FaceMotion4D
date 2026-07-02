import { Database, HardDrive, ShieldCheck, SlidersHorizontal, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function SettingsPage() {
  return (
    <div className="grid grid-cols-2 gap-4 max-xl:grid-cols-1">
      <Panel icon={ShieldCheck} title="Privacy">
        <div className="space-y-3 text-sm text-slate-300">
          <label className="flex items-center justify-between rounded-md border border-sky-400/10 bg-slate-950/60 px-3 py-2">
            Keep all face data local <input type="checkbox" defaultChecked />
          </label>
          <label className="flex items-center justify-between rounded-md border border-sky-400/10 bg-slate-950/60 px-3 py-2">
            Disable cloud endpoints <input type="checkbox" defaultChecked />
          </label>
        </div>
      </Panel>
      <Panel icon={SlidersHorizontal} title="Processing">
        <div className="space-y-3 text-sm text-slate-300">
          <label className="block">
            Max frames per job
            <input className="mt-2 w-full rounded-md border border-sky-400/20 bg-slate-950 px-3 py-2" defaultValue="900" />
          </label>
          <label className="block">
            Frame extraction stride
            <input className="mt-2 w-full rounded-md border border-sky-400/20 bg-slate-950 px-3 py-2" defaultValue="10" />
          </label>
        </div>
      </Panel>
      <Panel icon={HardDrive} title="Storage">
        <code className="block rounded-md border border-sky-400/10 bg-slate-950/70 px-3 py-2 text-sm text-cyan-300">
          backend/storage/projects
        </code>
      </Panel>
      <Panel icon={Database} title="Advanced Mode Roadmap">
        <div className="text-sm leading-7 text-slate-300">
          Face Anything, DECA, FLAME, PyTorch3D, and GPU acceleration are intentionally left as future optional modes.
        </div>
      </Panel>
    </div>
  );
}

function Panel({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="glass-panel rounded-lg p-5">
      <div className="mb-4 card-title"><Icon className="h-5 w-5 text-cyan-300" /> {title}</div>
      {children}
    </section>
  );
}
