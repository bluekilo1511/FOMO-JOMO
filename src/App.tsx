import { useCallback, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Game from "./components/Game";
import Encyclopedia from "./components/Encyclopedia";
import Assessment from "./components/Assessment";
import SmartFilter from "./components/SmartFilter";
import Journal from "./components/Journal";
import JomoJourney from "./components/JomoJourney";
import Footer from "./components/Footer";
import JomoCoach from "./components/JomoCoach";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { TabId } from "./types";
import { ASSESSMENT_DIMENSIONS } from "./data/assessment";

const STORAGE_KEYS = [
  "fomo_bookmarks",
  "fomo_assessments",
  "fomo_journal",
  "fomo_mailbox",
  "fomo_jomo",
];

function applyDemoData() {
  // Journal entries
  const journal = [
    { id: "demo-j1", situation: "Thấy bạn thân đi trà sữa với nhóm khác mà không rủ mình", emotion: "😔 Tự ti", behavior: "Mở story liên tục để xem lại", trigger: "So sánh xã hội", createdAt: Date.now() - 86400000 * 2 },
    { id: "demo-j2", situation: "Nhóm chat lớp nổ 50 tin nhắn lúc đang làm bài", emotion: "😤 Bồn chồn", behavior: "Vừa làm bài vừa liếc điện thoại", trigger: "Thông báo", createdAt: Date.now() - 86400000 },
    { id: "demo-j3", situation: "Bạn cùng lớp khoe điểm 9.5 môn Toán", emotion: "😰 Lo lắng", behavior: "So sánh điểm số của mình", trigger: "So sánh xã hội", createdAt: Date.now() - 3600000 },
  ];
  localStorage.setItem("fomo_journal", JSON.stringify(journal));

  // Mailbox: one user-submitted post
  localStorage.setItem(
    "fomo_mailbox",
    JSON.stringify([
      {
        id: "demo-m1",
        situation: "Đêm 23h vẫn lướt video vì sợ sáng mai 'tối cổ' không biết chuyện",
        feelings: "Mệt mỏi, sợ bỏ lỡ",
        createdAt: Date.now(),
        mine: true,
      },
    ])
  );

  // Assessment record: mixed answers
  const scores = ASSESSMENT_DIMENSIONS.flatMap(() => [3, 4, 2, 4, 3, 4, 3, 2, 4, 3, 2, 3]);
  localStorage.setItem(
    "fomo_assessments",
    JSON.stringify([
      { id: "demo-a1", date: Date.now() - 86400000 * 3, scores },
      { id: "demo-a2", date: Date.now() - 86400000, scores: scores.map((s) => Math.min(5, s + 1)) },
    ])
  );

  // JOMO: first 10 days done with reflections
  const jomo: Record<string, { day: number; done: boolean; answers: [string, string, string, string] }> = {};
  for (let d = 1; d <= 10; d++) {
    jomo[d] = {
      day: d,
      done: true,
      answers: [
        "Em đã ghi lại thói quen và thử tắt bớt thông báo",
        "Em cảm thấy nhẹ nhõm hơn khi không mở máy liên tục",
        "Có kiểm soát được nhưng vẫn còn hơi bồn chồn",
        "Nhận ra mình mở điện thoại nhiều hơn em tưởng",
      ],
    };
  }
  localStorage.setItem("fomo_jomo", JSON.stringify(jomo));

  // Bookmarks
  localStorage.setItem("fomo_bookmarks", JSON.stringify(["what-fomo", "skill-10min", "trigger-compare"]));
}

function clearAllData() {
  STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
}

export default function App() {
  const [tab, setTab] = useState<TabId>("game");
  const [jumpDay, setJumpDay] = useState<number | null>(null);
  // demoMode stored in localStorage so it survives reloads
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

  const navigate = useCallback(
    (t: TabId) => {
      setTab(t);
      if (t === "game") {
        setTimeout(() => {
          document.getElementById("cozy-game")?.scrollIntoView({ behavior: "smooth" });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    []
  );

  const goJomoDay = useCallback((day: number) => {
    setJumpDay(day);
    navigate("jomo");
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-cream overflow-x-hidden">
      <Header active={tab} onSelect={navigate} demoMode={demoMode} onToggleDemo={toggleDemo} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8" key={dataVersion}>
        {tab === "game" && (
          <>
            <Hero onNavigate={navigate} />
            <Game onNavigate={navigate} onGoJomoDay={goJomoDay} />
          </>
        )}
        {tab === "encyclopedia" && <Encyclopedia />}
        {tab === "assessment" && <Assessment />}
        {tab === "filter" && <SmartFilter />}
        {tab === "journal" && <Journal />}
        {tab === "jomo" && (
          <JomoJourney jumpDay={jumpDay} onJumpHandled={() => setJumpDay(null)} />
        )}
      </main>
      <Footer demoMode={demoMode} onToggleDemo={toggleDemo} />
      <JomoCoach />
    </div>
  );
}
