import { ExportCard } from "../components/cards/ExportCard";
import { ReconstructionCard } from "../components/cards/ReconstructionCard";
import type { AppState } from "../types";

export function ReconstructionPage({ state }: { state: AppState }) {
  return (
    <div className="grid grid-cols-[1fr_360px] gap-4 max-xl:grid-cols-1">
      <ReconstructionCard results={state.results} />
      <ExportCard projectId={state.projectId} results={state.results} />
    </div>
  );
}
