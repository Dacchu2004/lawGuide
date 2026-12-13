import { citationSource } from "../citationSource";
import { BookOpen, ExternalLink } from "lucide-react";
import type { RetrievedSection } from "../api/chat";

function getSourceUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function SectionCitations({ sections }: { sections: RetrievedSection[] }) {
  if (!sections.length) return null;

  return (
    <section aria-label="Retrieved passages" className="mt-4 space-y-2 border-t border-[#DAECFA] pt-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#125D95]">
        <BookOpen size={16} aria-hidden="true" /> Retrieved passages
      </h3>
      {sections.map((section, index) => {
        const source = getSourceUrl(citationSource(section.act, section.source_link));
        return (
          <details key={`${section.act}-${section.section}-${index}`} className="rounded-lg border border-[#DAECFA] bg-[#f6fbff] px-3 py-2">
            <summary className="cursor-pointer break-words text-sm font-medium text-[#125D95]">
              {section.section} · {section.act}
            </summary>
            <p className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words text-sm text-slate-700">{section.text}</p>
            {source ? (
              <a href={source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-[#125D95] underline">
                Open source document <ExternalLink size={13} aria-hidden="true" />
              </a>
            ) : (
              <p className="mt-2 text-xs text-slate-600">Source link unavailable</p>
            )}
          </details>
        );
      })}
    </section>
  );
}
