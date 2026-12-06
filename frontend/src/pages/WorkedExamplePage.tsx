import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Send } from "lucide-react";
import { Link } from "react-router-dom";
import SectionCitations from "../components/SectionCitations";
import { useAuth } from "../context/AuthContext";
import type { RetrievedSection } from "../api/chat";

const act = "Bharatiya Nagarik Suraksha Sanhita, 2023";
const source = "https://www.indiacode.nic.in/bitstream/123456789/21180/1/bharatiya_nagarik_suraksha_sanhita%2C_2023_1723877824_66c049c04ad7c_%281%29.pdf";
const passages: RetrievedSection[] = [
  {
    act, section: "Section 173(1)", jurisdiction: "central", source_link: source + "#page=66",
    text: "Summary of the provision. Information about a cognizable offence may be given orally or electronically to the officer in charge of a police station regardless of where the offence took place. An electronic report is taken on record after the informant signs it within three days.",
  },
  {
    act, section: "Section 173(2)", jurisdiction: "central", source_link: source + "#page=67",
    text: "Summary of the provision. A copy of the recorded information must be given promptly and free of charge to the informant or the victim.",
  },
  {
    act, section: "Section 173(4)", jurisdiction: "central", source_link: source + "#page=67",
    text: "Summary of the provision. If the station officer refuses to record the information, the person can send its substance in writing by post to the Superintendent of Police concerned. If that route fails, an application can be made to the Magistrate.",
  },
];

const languages = {
  en: {
    label: "English",
    questions: ["Can I report a cognizable offence outside the area where it happened?", "What if the police station refuses to record it?"],
    answers: [
      ["Yes. Section 173(1) allows you to report it at a police station even if it happened elsewhere.", "You can report it orally or electronically. For an electronic report, sign it within three days so it can be taken on record. Section 173(2) provides for a free copy for the informant or victim."],
      ["Section 173(4) allows you to send the information in writing by post to the Superintendent of Police concerned.", "If that route fails, the section allows you to apply to the Magistrate."],
    ],
  },
  hi: {
    label: "Hindi · हिन्दी",
    questions: ["क्या मैं संज्ञेय अपराध की सूचना उस इलाके के बाहर दे सकता हूँ जहाँ वह हुआ था?", "अगर पुलिस थाने में सूचना दर्ज करने से मना किया जाए तो क्या करें?"],
    answers: [
      ["हाँ। धारा 173(1) के तहत घटना किसी और इलाके में हुई हो तब भी आप पुलिस थाने में सूचना दे सकते हैं।", "सूचना मौखिक या इलेक्ट्रॉनिक रूप से दी जा सकती है। इलेक्ट्रॉनिक सूचना दर्ज कराने के लिए तीन दिनों के भीतर हस्ताक्षर करें। धारा 173(2) के अनुसार सूचनाकर्ता या पीड़ित को निःशुल्क प्रति मिलती है।"],
      ["धारा 173(4) के तहत सूचना लिखकर संबंधित पुलिस अधीक्षक को डाक से भेज सकते हैं।", "यदि इस रास्ते से समाधान न हो, तो मजिस्ट्रेट को आवेदन दिया जा सकता है।"],
    ],
  },
  ta: {
    label: "Tamil · தமிழ்",
    questions: ["பிடியாணையின்றிக் கைது செய்யக்கூடிய குற்றத்தை அது நடந்த பகுதிக்கு வெளியே புகாரளிக்கலாமா?", "காவல் நிலையம் தகவலைப் பதிவு செய்ய மறுத்தால் என்ன செய்வது?"],
    answers: [
      ["ஆம். பிரிவு 173(1) படி, குற்றம் வேறு பகுதியில் நடந்திருந்தாலும் காவல் நிலையத்தில் தகவல் அளிக்கலாம்.", "வாய்மொழியாகவோ மின்னணு முறையிலோ தகவல் அளிக்கலாம். மின்னணு தகவலைப் பதிவு செய்ய மூன்று நாட்களுக்குள் கையொப்பமிட வேண்டும். பிரிவு 173(2) படி, தகவல் அளித்தவருக்கோ பாதிக்கப்பட்டவருக்கோ இலவச நகல் வழங்கப்படும்."],
      ["பிரிவு 173(4) படி, தகவலை எழுத்துப்பூர்வமாக சம்பந்தப்பட்ட காவல் கண்காணிப்பாளருக்கு அஞ்சலில் அனுப்பலாம்.", "அதிலும் தீர்வு கிடைக்காவிட்டால், மாஜிஸ்திரேட்டிடம் விண்ணப்பிக்கலாம்."],
    ],
  },
  kn: {
    label: "Kannada · ಕನ್ನಡ",
    questions: ["ವಾರಂಟ್ ಇಲ್ಲದೆ ಬಂಧಿಸಬಹುದಾದ ಅಪರಾಧವನ್ನು ಅದು ನಡೆದ ಪ್ರದೇಶದ ಹೊರಗೆಯೂ ವರದಿ ಮಾಡಬಹುದೇ?", "ಪೊಲೀಸ್ ಠಾಣೆ ಮಾಹಿತಿಯನ್ನು ದಾಖಲಿಸಲು ನಿರಾಕರಿಸಿದರೆ ಏನು ಮಾಡಬೇಕು?"],
    answers: [
      ["ಹೌದು. ಸೆಕ್ಷನ್ 173(1) ಪ್ರಕಾರ, ಘಟನೆ ಬೇರೆ ಪ್ರದೇಶದಲ್ಲಿ ನಡೆದರೂ ಪೊಲೀಸ್ ಠಾಣೆಗೆ ಮಾಹಿತಿ ನೀಡಬಹುದು.", "ಮಾಹಿತಿಯನ್ನು ಮೌಖಿಕವಾಗಿ ಅಥವಾ ವಿದ್ಯುನ್ಮಾನವಾಗಿ ನೀಡಬಹುದು. ವಿದ್ಯುನ್ಮಾನ ಮಾಹಿತಿಯನ್ನು ದಾಖಲಿಸಲು ಮೂರು ದಿನಗಳೊಳಗೆ ಸಹಿ ಮಾಡಬೇಕು. ಸೆಕ್ಷನ್ 173(2) ಪ್ರಕಾರ ಮಾಹಿತಿದಾರರಿಗೆ ಅಥವಾ ಸಂತ್ರಸ್ತರಿಗೆ ಉಚಿತ ಪ್ರತಿ ದೊರೆಯುತ್ತದೆ."],
      ["ಸೆಕ್ಷನ್ 173(4) ಪ್ರಕಾರ, ಮಾಹಿತಿಯನ್ನು ಬರಹದಲ್ಲಿ ಸಂಬಂಧಪಟ್ಟ ಪೊಲೀಸ್ ಅಧೀಕ್ಷಕರಿಗೆ ಅಂಚೆ ಮೂಲಕ ಕಳುಹಿಸಬಹುದು.", "ಆ ಮಾರ್ಗ ವಿಫಲವಾದರೆ ಮ್ಯಾಜಿಸ್ಟ್ರೇಟ್‌ಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು."],
    ],
  },
};

type Language = keyof typeof languages;
type ExampleResult = { question: 0 | 1; language: Language; detailed: boolean };

export default function WorkedExamplePage() {
  const { user } = useAuth();
  const [language, setLanguage] = useState<Language>("en");
  const [detailed, setDetailed] = useState(true);
  const [question, setQuestion] = useState<0 | 1>(0);
  const [result, setResult] = useState<ExampleResult | null>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const answerCopy = result ? languages[result.language] : null;

  useEffect(() => {
    if (result && answerHeading.current) {
      answerHeading.current.focus({ preventScroll: true });
      answerHeading.current.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [result]);

  return (
    <div className="min-h-screen bg-[#f4faff] text-slate-900">
      <header className="border-b border-[#DAECFA] bg-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3" aria-label="Example navigation">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#125D95]">
            <ArrowLeft size={16} aria-hidden="true" /> LawGuide India
          </Link>
          <Link to={user ? "/home/chat" : "/auth"} state={{ redirectTo: "/home/chat" }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#125D95] px-4 py-2 text-sm font-semibold text-white hover:bg-[#084976]">
            {user ? "Open live chat" : "Sign in for live chat"} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-6 pt-4 sm:pt-5">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Try LawGuide</h1>
        <p className="mt-2 max-w-2xl text-slate-600">Explore a worked example about reporting a cognizable offence. The questions, explanations and passages are preloaded for this scenario.</p>
        <div className="mt-4 grid items-start gap-4 md:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="space-y-3 rounded-2xl border border-[#DAECFA] bg-white p-4">
            <h2 className="font-semibold">Example settings</h2>
            <p id="example-languages" className="text-xs leading-relaxed text-slate-700">
              <strong className="font-semibold">More languages in live chat</strong><br />
              Telugu, Malayalam, Marathi, Bengali, and Gujarati
            </p>
            <label className="block text-sm font-medium">
              Answer language
              <select value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-describedby="example-languages"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2">
                {Object.entries(languages).map(([code, option]) => <option key={code} value={code}>{option.label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Explanation
              <select value={detailed ? "detailed" : "brief"} onChange={(event) => setDetailed(event.target.value === "detailed")}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2">
                <option value="detailed">Detailed</option>
                <option value="brief">Brief</option>
              </select>
            </label>
            <p className="text-sm text-slate-600">Jurisdiction · India-wide</p>
            <button type="button" onClick={() => { setResult(null); setQuestion(0); }}
              disabled={!result} className="inline-flex items-center gap-2 text-sm font-semibold text-[#125D95] disabled:opacity-50">
              <RotateCcw size={15} aria-hidden="true" /> Reset conversation
            </button>
          </aside>
          <section aria-label="Worked example" className="min-w-0 rounded-2xl border border-[#DAECFA] bg-white p-4 sm:p-5">
            <form onSubmit={(event) => { event.preventDefault(); setResult({ question, language, detailed }); }}
              className="flex flex-wrap items-end gap-3">
              <label className="min-w-0 flex-1 basis-60 text-sm font-semibold">
                Example question
                <select value={question} onChange={(event) => setQuestion(event.target.value === "0" ? 0 : 1)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm font-normal">
                  {languages[language].questions.map((prompt, index) => <option key={index} value={index}>{prompt}</option>)}
                </select>
              </label>
              <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#125D95] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#084976]">
                <Send size={15} aria-hidden="true" /> Run example
              </button>
            </form>
            {result && answerCopy && (
              <article className="mt-4 rounded-xl border border-slate-200 p-4" aria-labelledby="example-answer">
                <h2 ref={answerHeading} id="example-answer" tabIndex={-1}
                  className="mb-2 scroll-m-4 text-sm font-semibold text-[#125D95] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                  Example explanation
                </h2>
                <p lang={result.language} className="mb-3 rounded-lg bg-[#DAECFA] px-3 py-2 text-sm font-medium">
                  {answerCopy.questions[result.question]}
                </p>
                <div lang={result.language} className="space-y-2 text-sm leading-relaxed">
                  <p>{answerCopy.answers[result.question][0]}</p>
                  {result.detailed && <p>{answerCopy.answers[result.question][1]}</p>}
                </div>
                <SectionCitations key={result.question} sections={result.question === 0 ? passages.slice(0, 2) : passages.slice(2)} />
              </article>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
