const CITATION_PREFIX = "lawguide:citations:v1\n";

export function encodeAnswer(content: string, citations: unknown) {
  if (!Array.isArray(citations) || !citations.length) return content;
  return CITATION_PREFIX + JSON.stringify({ content, citations });
}

export function decodeAnswer(content: string) {
  if (content.startsWith(CITATION_PREFIX)) {
    try {
      const saved = JSON.parse(content.slice(CITATION_PREFIX.length));
      if (typeof saved?.content === "string" && Array.isArray(saved.citations)) {
        return { content: saved.content, citations: saved.citations };
      }
    } catch {
      // Preserve legacy text even when it starts with the reserved marker.
    }
  }
  return { content };
}
