import { motion } from "framer-motion";

import { BottomStatusBar } from "../components/cards/BottomStatusBar";
import { DepthMapCard } from "../components/cards/DepthMapCard";
import { ExportCard } from "../components/cards/ExportCard";
import { InputVideoCard } from "../components/cards/InputVideoCard";
import { PipelineCard } from "../components/cards/PipelineCard";
import { ReconstructionCard } from "../components/cards/ReconstructionCard";
import { TrackingCard } from "../components/cards/TrackingCard";
import type { AppState } from "../types";

interface DashboardProps {
  state: AppState;
  busy: boolean;
  onUpload: (file: File) => Promise<void>;
  onProcess: () => Promise<void>;
}

export function Dashboard({ state, busy, onUpload, onProcess }: DashboardProps) {
  return (
    <>
      <motion.div
        className="grid grid-cols-[1.25fr_1.1fr_0.8fr] gap-4 max-2xl:grid-cols-[1fr_1fr] max-xl:grid-cols-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <div className="space-y-4">
          <InputVideoCard
            filename={state.filename}
            videoUrl={state.videoUrl}
            metadata={state.metadata}
            busy={busy}
            onUpload={onUpload}
            onProcess={onProcess}
          />
          <TrackingCard results={state.results} videoUrl={state.videoUrl} />
        </div>
        <div className="space-y-4">
          <ReconstructionCard results={state.results} />
          <DepthMapCard results={state.results} />
        </div>
        <div className="space-y-4 max-2xl:col-span-2 max-xl:col-span-1">
          <PipelineCard status={state.status} />
          <ExportCard projectId={state.projectId} results={state.results} />
        </div>
      </motion.div>
      <BottomStatusBar status={state.status} />
    </>
  );
}
