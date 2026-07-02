import { PipelineCard } from "../components/cards/PipelineCard";
import { TrackingCard } from "../components/cards/TrackingCard";
import type { AppState } from "../types";

export function TrackingPage({ state }: { state: AppState }) {
  return (
    <div className="grid grid-cols-[1fr_420px] gap-4 max-xl:grid-cols-1">
      <TrackingCard results={state.results} videoUrl={state.videoUrl} />
      <PipelineCard status={state.status} />
    </div>
  );
}
