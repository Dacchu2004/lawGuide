const pdfRoot = "https://raw.githubusercontent.com/Dacchu2004/lawGuide/144b18ff93f5ecad41b1dee8359bcf2f73fd2a12/ai-microservice/data";

const sources = new Map([
  ["Bharatiya Nyaya Sanhita 2023", pdfRoot + "/BNS_2023.pdf"],
  ["Bharatiya Nagarik Suraksha Sanhita 2023", pdfRoot + "/BNSS_2023.pdf"],
]);

export function citationSource(act: string, link?: string | null) {
  return link?.trim() || sources.get(act);
}
