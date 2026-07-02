import { useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { getResults, getStatus, health, startProcessing, uploadVideo } from "./api/client";
import { Header } from "./components/layout/Header";
import { Sidebar } from "./components/layout/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { ExportPage } from "./pages/Export";
import { ReconstructionPage } from "./pages/Reconstruction";
import { SettingsPage } from "./pages/Settings";
import { TrackingPage } from "./pages/Tracking";
import { UploadPage } from "./pages/Upload";
import type { AppState } from "./types";

export default function App() {
  const [state, setState] = useState<AppState>({});
  const [backendReady, setBackendReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    health().then(() => setBackendReady(true)).catch(() => setBackendReady(false));
  }, []);

  const handleUpload = useCallback(async (file: File, webcam = false) => {
    setBusy(true);
    try {
      const uploaded = await uploadVideo(file, webcam);
      setState((current) => {
        if (current.videoUrl) URL.revokeObjectURL(current.videoUrl);
        return {
          projectId: uploaded.project_id,
          filename: uploaded.filename,
          metadata: uploaded.metadata,
          videoUrl: URL.createObjectURL(file),
          error: undefined
        };
      });
    } catch (error) {
      setState((current) => ({ ...current, error: error instanceof Error ? error.message : "Upload failed" }));
    } finally {
      setBusy(false);
    }
  }, []);

  const handleProcess = useCallback(async () => {
    if (!state.projectId) return;
    setBusy(true);
    try {
      const status = await startProcessing(state.projectId);
      setState((current) => ({ ...current, status, error: undefined }));
    } catch (error) {
      setBusy(false);
      setState((current) => ({ ...current, error: error instanceof Error ? error.message : "Processing failed" }));
    }
  }, [state.projectId]);

  useEffect(() => {
    if (!state.projectId || state.status?.state !== "processing") return undefined;
    const timer = window.setInterval(async () => {
      try {
        const status = await getStatus(state.projectId!);
        setState((current) => ({ ...current, status, error: status.error ?? undefined }));
        if (status.state === "completed") {
          const results = await getResults(state.projectId!);
          setState((current) => ({ ...current, status, results, error: undefined }));
          setBusy(false);
        }
        if (status.state === "error") setBusy(false);
      } catch (error) {
        setBusy(false);
        setState((current) => ({ ...current, error: error instanceof Error ? error.message : "Status polling failed" }));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.projectId, state.status?.state]);

  return (
    <div className="min-h-screen text-slate-50">
      <Sidebar />
      <main className="min-h-screen pl-[254px] pr-4 pt-5 max-lg:px-4">
        <Header ready={backendReady} />
        {state.error ? (
          <div className="mb-4 rounded-md border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">
            {state.error}
          </div>
        ) : null}
        <Routes>
          <Route path="/" element={<Dashboard state={state} busy={busy} onUpload={(file) => handleUpload(file)} onProcess={handleProcess} />} />
          <Route path="/upload" element={<UploadPage state={state} busy={busy} onUpload={handleUpload} onProcess={handleProcess} />} />
          <Route path="/reconstruction" element={<ReconstructionPage state={state} />} />
          <Route path="/viewer" element={<ReconstructionPage state={state} />} />
          <Route path="/tracking" element={<TrackingPage state={state} />} />
          <Route path="/export" element={<ExportPage state={state} />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}
