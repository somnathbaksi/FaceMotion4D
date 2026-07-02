import { DepthMapCard } from "../components/cards/DepthMapCard";
import { ExportCard } from "../components/cards/ExportCard";
import type { AppState } from "../types";

export function ExportPage({ state }: { state: AppState }) {
  return (
    <div className="grid grid-cols-[420px_1fr] gap-4 max-xl:grid-cols-1">
      <ExportCard projectId={state.projectId} results={state.results} />
      <DepthMapCard results={state.results} />
    </div>
  );
}
