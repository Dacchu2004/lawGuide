import api from "./client";

export interface LibrarySection {
  id: string;
  act: string;
  section: string;
  text: string;
  jurisdiction?: string;
  state?: string;
  domain?: string;
  sourceLink?: string;
  source_link?: string;
  createdAt?: string;
}

export interface LibrarySearchPayload {
  query: string;
  act?: string | string[];
  section?: string;
  domain?: string;           // ✅ ADD
  jurisdiction?: string;     // ✅ ADD
}

// ✅ Real DB search with ALL dynamic filters
export async function searchLibrary(
  payload: LibrarySearchPayload
): Promise<LibrarySection[]> {
  const params = new URLSearchParams();
  if (payload.query) params.set("query", payload.query);
  if (Array.isArray(payload.act)) payload.act.forEach((act) => params.append("act", act));
  else if (payload.act) params.set("act", payload.act);
  if (payload.section) params.set("section", payload.section);
  if (payload.domain) params.set("domain", payload.domain);
  if (payload.jurisdiction) params.set("jurisdiction", payload.jurisdiction);

  const res = await api.get("/laws/search", { params });
  return res.data.results;
}

// ✅ Get all Acts
export async function getActs(): Promise<string[]> {
  const res = await api.get("/laws/acts");
  return res.data.acts.map((a: any) => a.act);
}

// ✅ Get single section
export async function getSectionById(id: string): Promise<LibrarySection> {
  const res = await api.get(`/laws/${id}`);
  return res.data;
}
