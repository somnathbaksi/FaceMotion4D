import type { ProjectResults, ProjectStatus, ProjectUploadResponse } from "../types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";
const STATIC_BASE = API_BASE.replace(/\/api\/?$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail ?? response.statusText);
  }
  return response.json() as Promise<T>;
}

export function resolveAsset(path?: string): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return `${STATIC_BASE}${path}`;
}

export async function health() {
  return request<{ status: string; mode: string; processing: string }>("/health");
}

export async function uploadVideo(file: File, webcam = false): Promise<ProjectUploadResponse> {
  const form = new FormData();
  form.append("file", file);
  return request<ProjectUploadResponse>(webcam ? "/projects/webcam" : "/projects/upload", {
    method: "POST",
    body: form
  });
}

export async function startProcessing(projectId: string): Promise<ProjectStatus> {
  return request<ProjectStatus>(`/projects/${projectId}/process`, { method: "POST" });
}

export async function getStatus(projectId: string): Promise<ProjectStatus> {
  return request<ProjectStatus>(`/projects/${projectId}/status`);
}

export async function getResults(projectId: string): Promise<ProjectResults> {
  return request<ProjectResults>(`/projects/${projectId}/results`);
}

export async function getMesh(projectId: string): Promise<{ points: Array<{ x: number; y: number; z: number }> }> {
  return request(`/projects/${projectId}/mesh`);
}

export function exportUrl(projectId: string): string {
  return `${API_BASE}/projects/${projectId}/export`;
}
