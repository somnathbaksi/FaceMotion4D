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
      setState({
        projectId: uploaded.project_id,
        filename: uploaded.filename,
        metadata: uploaded.metadata,
        videoUrl: URL.createObjectURL(file)
      });
    } finally {
      setBusy(false);
    }
  }, []);

  const handleProcess = useCallback(async () => {
    if (!state.projectId) return;
    setBusy(true);
    const status = await startProcessing(state.projectId);
    setState((current) => ({ ...current, status }));
  }, [state.projectId]);

  useEffect(() => {
    if (!state.projectId || state.status?.state !== "processing") return undefined;
    const timer = window.setInterval(async () => {
      const status = await getStatus(state.projectId!);
      setState((current) => ({ ...current, status }));
      if (status.state === "completed") {
        const results = await getResults(state.projectId!);
        setState((current) => ({ ...current, status, results }));
        setBusy(false);
      }
      if (status.state === "error") setBusy(false);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.projectId, state.status?.state]);

  return (
    <div className="min-h-screen text-slate-50">
      <Sidebar />
      <main className="min-h-screen pl-[254px] pr-4 pt-5 max-lg:px-4">
        <Header ready={backendReady} />
        <Routes>
          <Route path="/" element={<Dashboard state={state} busy={busy} onUpload={(file) => handleUpload(file)} onProcess={handleProcess} />} />
          <Route path="/upload" element={<UploadPage state={state} busy={busy} onUpload={handleUpload} onProcess={handleProcess} />} />
          <Route path="/reconstruction" element={<ReconstructionPage state={state} />} />
          <Route path="/tracking" element={<TrackingPage state={state} />} />
          <Route path="/export" element={<ExportPage state={state} />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}
