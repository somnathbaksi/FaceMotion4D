# API

Base URL: `http://localhost:8000/api`

## `GET /health`

Returns local backend status.

## `POST /projects/upload`

Multipart field: `file`

Creates a local project and returns metadata.

## `POST /projects/webcam`

Same as upload, intended for browser-recorded WEBM blobs.

## `POST /projects/{project_id}/process`

Starts background processing.

## `GET /projects/{project_id}/status`

Returns pipeline state and progress.

## `GET /projects/{project_id}/results`

Returns metadata, tracking stats, mesh stats, depth stats, and static asset URLs.

## `GET /projects/{project_id}/landmarks`

Returns full landmark JSON.

## `GET /projects/{project_id}/mesh`

Returns Three.js-friendly point cloud JSON.

## `GET /projects/{project_id}/export`

Downloads the project ZIP.
