export type User = { id: string; name: string; email: string };
export type Workspace = {
  id: string; name: string; description?: string | null;
  owner?: User; memberCount?: number; updatedAt?: string;
};
export type Note = { id: string; title: string; updatedAt?: string; content?: string };
