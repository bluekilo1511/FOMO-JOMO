import { useCallback, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Encyclopedia from "./components/Encyclopedia";
import JomoJourney from "./components/JomoJourney";
import MediaLibrary from "./components/MediaLibrary";
import Guidebook from "./components/Guidebook";
import Assessment from "./components/Assessment";
import JomoCoach from "./components/JomoCoach";
import PartnersHub from "./components/PartnersHub";
import Game from "./components/Game";
import { JourneyProvider } from "./context/JourneyContext";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { TabId } from "./types";
import { ASSESSMENT_DIMENSIONS } from "./data/assessment";
import { JOMO_DAYS } from "./data/jomo";
import type { AssessmentRecord, JomoDayRecord, JournalEntry, MailboxPost } from "./types";

const STORAGE_KEYS = [
  "fomo_journal", "fomo_mailbox", "fomo_assessments", "fomo_jomo",
  "fomo_profile", "fomo_eval_feedback", "fomo_demo_mode", "fomo_signs",
];

function applyDemoData() {
  const journal: JournalEntry[] = [
    { id: "d1", situation: "Bạn thân đi chơi không rủ mình", emotion: "😔 Buồn", behavior: "Lướt story liên tục", trigger: "So sánh xã hội", createdAt: Date.now() - 86400000 },
    { id: "d2", situation: "Nhóm chat rung 100 tin cuối tuần", emotion: "😰 Bồn chồn", behavior: "Mở điện thoại giữa giờ học", trigger: "Thông báo", createdAt: Date.now() - 172800000 },
  ];
  const mailbox: MailboxPost[] = [
    { id: "m1", situation: "Thấy bạn bè đi chơi xa mà không có mình", feelings: "Tủi thân, lo bị bỏ lại", mine: false },
  ];
  const assessments: AssessmentRecord[] = [
    { id: "a1", date: Date.now() - 86400000, scores: ASSESSMENT_DIMENSIONS.flatMap(() => [3, 4, 2, 3, 4]) },
    { id: "a2", date: Date.now(), scores: ASSESSMENT_DIMENSIONS.flatMap(() => [2, 3, 2, 4, 3]) },
  ];
  const jomo: Record<number, JomoDayRecord> = {};
  JOMO_DAYS.slice(0, 10).forEach((d) => {
    jomo[d.day] = { day: d.day, done: true, answers: d.journal.map(() => "Ổn ạ!") };
  });
  localStorage.setItem("fomo_journal", JSON.stringify(journal));
  localStorage.setItem("fomo_mailbox", JSON.stringify(mailbox));
  localStorage.setItem("fomo_assessments", JSON.stringify(assessments));
  localStorage.setItem("fomo_jomo", JSON.stringify(jomo));
  localStorage.setItem("fomo_demo_mode", "true");
}

function clearAllData() {
  STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
}

export default function App() {
  const [tab, setTab] = useState<TabId>("home");
  const [jumpDay, setJumpDay] = useState<number | null>(null);
  const [demoMode, setDemoMode] = useLocalStorage<boolean>("fomo_demo_mode", false);
  const [dataVersion, setDataVersion] = useState(0);

  const toggleDemo = useCallback(() => {
    if (demoMode) {
      clearAllData();
      setDemoMode(false);
    } else {
      applyDemoData();
      setDemoMode(true);
    }
    setDataVersion((v) => v + 1);
    window.location.reload();
  }, [demoMode, setDemoMode]);

  const navigate = useCallback((t: TabId) => {
    setTab(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <JourneyProvider>
    <div className="min-h-screen flex flex-col bg-[#FBF9F4] overflow-x-hidden">
      <Header active={tab} onSelect={navigate} demoMode={demoMode} onToggleDemo={toggleDemo} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8" key={dataVersion}>
        {tab === "home" && <Home onNavigate={navigate} />}
        {tab === "fomo" && <Encyclopedia onNavigate={navigate} />}
        {tab === "jomo" && (
          <JomoJourney jumpDay={jumpDay} onJumpHandled={() => setJumpDay(null)} />
        )}
        {tab === "media" && <MediaLibrary />}
        {tab === "guide" && <Guidebook />}
        {tab === "evaluate" && <Assessment />}
        {tab === "partners" && <PartnersHub />}
        {tab === "game" && (
          <Game
            onNavigate={navigate}
            onGoJomoDay={(d) => { setJumpDay(d); navigate("jomo"); }}
          />
        )}
      </main>
      <Footer demoMode={demoMode} onToggleDemo={toggleDemo} />
      <JomoCoach />
    </div>
    </JourneyProvider>
  );
}
