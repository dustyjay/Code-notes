import { apiRequest } from "../../lib/api-client";
import type { Note, Workspace } from "../../lib/types";

export const getWorkspaces = () => apiRequest<Workspace[]>("/workspaces");
export const createWorkspace = (name: string, description = '') =>
  apiRequest<Workspace>("/workspaces", { method: "POST", body: JSON.stringify({ name, description }) });
export const joinWorkspace = (code: string) =>
  apiRequest<Workspace>("/workspaces/join", { method: "POST", body: JSON.stringify({ code }) });
export const getWorkspace = (id: string) => apiRequest<Workspace>(`/workspaces/${id}`);
export const getNotes = (id: string) => apiRequest<Note[]>(`/workspaces/${id}/notes`);
export const createNote = (id: string, title: string) =>
  apiRequest<Note>(`/workspaces/${id}/notes`, { method: "POST", body: JSON.stringify({ title }) });
