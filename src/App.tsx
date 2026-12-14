import {
  ArrowRight, BookOpen, CalendarClock, Check, CheckCircle2, ChevronLeft,
  ChevronRight, CircleHelp, Clock3, Filter, Flame, Gamepad2, History, Home as HomeIcon, Languages,
  Pin, PinOff, Plus, RotateCcw, Settings, Shuffle, Trophy, X
} from "lucide-react";
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState
} from "react";
import type { Dispatch, FormEvent, PropsWithChildren, ReactNode, SetStateAction } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { SURAH_BY_NUMBER } from "./data/quranSurahs";
import { assignDistinctColors } from "./utils/distinctColors";
import { maskTokenAt, pickRandomAyahWord } from "./utils/ayahWords";
import { isCorrectSurahAnswer } from "./utils/surahMatching";
import { darkColors, lightColors, type AppColors } from "./theme/palettes";
import type { AyahPayload, ChallengeConfig, ChallengeMode, ChallengeOutcome, ChallengeSessionRecord, PracticeMode, UserProgress } from "./types/challenge";
import type { CompetitionConfig, CompetitionParticipant, CompetitionQuestionType } from "./types/competition";

type Language = "en" | "ar";
type ThemeSetting = "light" | "dark" | "system";
type AppState = {
  version: 1;
  onboardingComplete: boolean;
  language: Language;
  languageFollowSystem: boolean;
  theme: ThemeSetting;
  reducedMotion: boolean;
  pinnedMode: PracticeMode | null;
  challengeConfig: ChallengeConfig;
  progress: UserProgress;
};
type VerseRow = { verseId: number; suraId: number; verse: string };
const KEY = "quranChallengeWeb:v1";
const defaultState: AppState = {
  version: 1,
  onboardingComplete: false,
  language: "en",
  languageFollowSystem: true,
  theme: "system",
  reducedMotion: false,
  pinnedMode: null,
  challengeConfig: {
    scheduled: { enabled: false, times: ["08:00", "20:00"] },
    random: { enabled: false, windowStart: "08:00", windowEnd: "22:00", triggersPerDay: 2 },
  },
  progress: { completedCount: 0, streakDays: 0, history: [] },
};

const words: Record<Language, Record<string, string>> = {
  en: {
    app: "Quran Challenge", home: "Home", games: "Games", schedule: "Schedule", history: "History", settings: "Settings",
    gamesSubtitle: "Start a mode or pin one to Home for quick access",
    scheduledRow: "Scheduled challenge", randomRow: "Random challenge",
    upcomingSchedules: "Upcoming schedules", noUpcomingSchedules: "No upcoming schedules",
    welcome: "A quiet place to return to Quran practice.", welcomeBody: "Build a steady practice, one Ayah at a time. Your progress stays on this device.",
    getStarted: "Get started", quickPractice: "Quick practice", playSurah: "Guess the Surah", practiceHint: "Read an Ayah and name its Surah.",
    streak: "Day streak", correct: "Correct answers", today: "Today's practice", rounds: "{rounds} rounds · {accuracy}% accuracy",
    pinned: "Pinned practice", choosePinned: "Choose a practice mode", pinHint: "Pin your favorite mode for quick access.",
    allModes: "Practice modes", missingWord: "Missing word", missingHint: "Recall a hidden word from an Ayah.",
    customSession: "Custom session", customHint: "Choose your rounds and question types.", competition: "Competition",
    competitionHint: "Play together in teams or as individuals.", pin: "Pin mode", unpin: "Unpin mode",
    fixed: "Fixed-time reminders", random: "Random reminders", upcoming: "Your reminders", noReminders: "No reminders configured yet.",
    configure: "Configure", enabled: "Enable reminders", addTime: "Add time", save: "Save settings", start: "Start practice",
    window: "Daily time window", triggers: "Reminders per day", permission: "Browser notifications are optional. Reminders can only fire while this site is open; delivery is not guaranteed after you close the tab.",
    askPermission: "Enable browser notifications", notificationDenied: "Notification permission was not granted.",
    historyTitle: "Practice history", historyIntro: "Your recent rounds are saved on this browser.", emptyHistory: "Your practice history will appear here.",
    all: "All", correctResult: "Correct", incorrect: "Incorrect", timeout: "Timed out", mode: "Mode",
    shareAyah: "Share Ayah", shareFailed: "Could not share this Ayah.", notificationError: "Could not send the notification.",
    testNotification: "Send test notification", testSent: "Test notification sent.",
    primaryNavigation: "Primary navigation",
    removeTime: "Remove time", invalidWindow: "The end time must be later than the start.", ayahLoadError: "Could not load an Ayah. Check your connection and try again.",
    preferences: "Preferences", language: "Language", followSystem: "Use device setting", theme: "Appearance", light: "Light", dark: "Dark", system: "System",
    reducedMotion: "Reduce motion", privacy: "Your data stays in this browser. Quran text is bundled with the app; no account is required.",
    reset: "Reset local data", resetConfirm: "Clear your settings and practice history from this browser?", cancel: "Cancel", resetDone: "Local app data was reset.",
    keepOnboarding: "Keep onboarding complete",
    back: "Back", loading: "Loading an Ayah…", enterAnswer: "Enter the Surah name or number", submit: "Check answer", reveal: "Reveal answer",
    next: "Next Ayah", retry: "Try again", correctFeedback: "Correct — well done.", wrongFeedback: "Not quite. Try another answer.", revealFeedback: "The answer was {answer}.",
    timeLeft: "Time remaining", round: "Round {n} of {total}", sessionDone: "Session complete", backHome: "Back to home",
    missingPrompt: "One word is hidden. Can you remember it?", wordAnswer: "Type the missing Arabic word", correctWord: "Correct — well remembered.",
    wrongWord: "The missing word was {word}.", questionCount: "Number of rounds", questionTypes: "Question types",
    teams: "Teams", players: "Players", teamName: "Team {n}", playerName: "Player {n}", participants: "Participants",
    addParticipant: "Add participant", removeParticipant: "Remove participant", duration: "Seconds per question", startCompetition: "Start competition",
    scoreboard: "Scoreboard", nextTurn: "Next turn", winner: "Winner", noWinner: "It's a tie!", score: "Score",
    awardTitle: "Award this round", awardHint: "Award the point to {name}, or continue with no point.", tapToAward: "Tap to award",
    noPoint: "No point", nextRound: "Next round",
    scheduledSetup: "Fixed schedule", randomSetup: "Random schedule", startTime: "Start", endTime: "End",
    scheduledTitle: "Scheduled reminders", scheduledIntro: "Daily fixed-time reminders",
    scheduledToggle: "Reminder", scheduledEnable: "Enable scheduled reminders",
    scheduledTimes: "Reminder times", scheduledTimesHint: "Tap a time to change it. Add more reminders if you like.",
    randomTitle: "Random reminders", randomIntro: "Set the daily window and number of challenge reminders",
    randomToggle: "Reminder", randomEnable: "Enable random reminders",
    randomWindowLabel: "Allowed hours", randomWindowHint: "Choose when random reminders can arrive",
    randomCountLabel: "Random challenges per day", saveFixed: "Save schedule", saveRandom: "Save reminders",
    todayAccuracy: "Today's rounds", settingsIntro: "Make the app feel right for you.", resetWarning: "This clears saved settings and history.",
    noFilterResults: "No rounds match these filters.", surah: "Surah", ayah: "Ayah",
    quickMode: "Start a round", homeSubtitle: "A little Quran practice, every day.", filter: "Filters",
    competitionModeHint: "Choose teams or individual players.",
    questionMinHint: "At least {n} rounds are required for every participant.",
    colorsHint: "Each participant gets a distinct color.",
    sessionScore: "{correct} of {total} correct",
    revealCountsIncorrect: "Revealing the answer counts as an incorrect attempt.",
  },
  ar: {
    app: "تحدي القرآن", home: "الرئيسية", games: "الألعاب", schedule: "الجدول", history: "السجل", settings: "الإعدادات",
    gamesSubtitle: "ابدأ نمطًا أو ثبّته في الرئيسية للوصول السريع",
    scheduledRow: "تحدي مجدول", randomRow: "تحدي عشوائي",
    upcomingSchedules: "الجداول القادمة", noUpcomingSchedules: "لا توجد جداول قادمة",
    welcome: "مساحة هادئة للعودة إلى ممارسة القرآن.", welcomeBody: "داوم على الممارسة، آيةً بعد آية. يبقى تقدمك على هذا الجهاز.",
    getStarted: "ابدأ", quickPractice: "ممارسة سريعة", playSurah: "خمن السورة", practiceHint: "اقرأ آية وحدد اسم سورتها.",
    streak: "أيام متتالية", correct: "إجابات صحيحة", today: "ممارسة اليوم", rounds: "{rounds} جولات · دقة {accuracy}٪",
    pinned: "الممارسة المثبتة", choosePinned: "اختر نمط ممارسة", pinHint: "ثبّت نمطك المفضل للوصول إليه بسرعة.",
    allModes: "أنماط الممارسة", missingWord: "الكلمة المفقودة", missingHint: "تذكر كلمة مخفية من آية.",
    customSession: "جلسة مخصصة", customHint: "اختر عدد الجولات وأنواع الأسئلة.", competition: "مسابقة",
    competitionHint: "العبوا معاً في فرق أو أفراد.", pin: "ثبّت النمط", unpin: "أزل التثبيت",
    fixed: "تذكيرات بوقت محدد", random: "تذكيرات عشوائية", upcoming: "تذكيراتك", noReminders: "لم يتم إعداد تذكيرات بعد.",
    configure: "إعداد", enabled: "تفعيل التذكيرات", addTime: "أضف وقتاً", save: "حفظ الإعدادات", start: "ابدأ الممارسة",
    window: "الفترة اليومية", triggers: "التذكيرات يومياً", permission: "إشعارات المتصفح اختيارية. لا تعمل التذكيرات إلا أثناء فتح الموقع، ولا يمكن ضمان وصولها بعد إغلاق التبويب.",
    askPermission: "تفعيل إشعارات المتصفح", notificationDenied: "لم يتم منح إذن الإشعارات.",
    historyTitle: "سجل الممارسة", historyIntro: "تُحفظ جولاتك الأخيرة في هذا المتصفح.", emptyHistory: "سيظهر سجل ممارستك هنا.",
    all: "الكل", correctResult: "صحيح", incorrect: "غير صحيح", timeout: "انتهى الوقت", mode: "النمط",
    shareAyah: "مشاركة الآية", shareFailed: "تعذرت مشاركة الآية.", notificationError: "تعذر إرسال الإشعار.",
    testNotification: "إرسال إشعار تجريبي", testSent: "تم إرسال الإشعار التجريبي.",
    primaryNavigation: "التنقل الرئيسي",
    removeTime: "إزالة الوقت", invalidWindow: "يجب أن يكون وقت النهاية بعد وقت البداية.", ayahLoadError: "تعذر تحميل الآية. تحقق من اتصالك وحاول مجدداً.",
    preferences: "التفضيلات", language: "اللغة", followSystem: "استخدام إعداد الجهاز", theme: "المظهر", light: "فاتح", dark: "داكن", system: "النظام",
    reducedMotion: "تقليل الحركة", privacy: "تبقى بياناتك في هذا المتصفح. نص القرآن مضمن في التطبيق ولا يلزم إنشاء حساب.",
    reset: "مسح البيانات المحلية", resetConfirm: "هل تريد مسح الإعدادات وسجل الممارسة من هذا المتصفح؟", cancel: "إلغاء", resetDone: "تم مسح بيانات التطبيق المحلية.",
    keepOnboarding: "الإبقاء على شاشة البدء مكتملة",
    back: "رجوع", loading: "جارٍ تحميل آية…", enterAnswer: "اكتب اسم السورة أو رقمها", submit: "تحقق من الإجابة", reveal: "إظهار الإجابة",
    next: "الآية التالية", retry: "حاول مجدداً", correctFeedback: "إجابة صحيحة، أحسنت.", wrongFeedback: "ليست الإجابة الصحيحة، حاول مرة أخرى.", revealFeedback: "الإجابة هي {answer}.",
    timeLeft: "الوقت المتبقي", round: "الجولة {n} من {total}", sessionDone: "اكتملت الجلسة", backHome: "العودة للرئيسية",
    missingPrompt: "كلمة واحدة مخفية. هل تتذكرها؟", wordAnswer: "اكتب الكلمة العربية المفقودة", correctWord: "صحيح، أحسنت التذكر.",
    wrongWord: "الكلمة المفقودة هي {word}.", questionCount: "عدد الجولات", questionTypes: "أنواع الأسئلة",
    teams: "فرق", players: "لاعبون", teamName: "الفريق {n}", playerName: "اللاعب {n}", participants: "المشاركون",
    addParticipant: "أضف مشاركاً", removeParticipant: "أزل مشاركاً", duration: "ثوانٍ لكل سؤال", startCompetition: "ابدأ المسابقة",
    scoreboard: "النتيجة", nextTurn: "الدور التالي", winner: "الفائز", noWinner: "تعادل!", score: "النقاط",
    awardTitle: "منح نقاط الجولة", awardHint: "امنح النقطة لـ {name}، أو تابع بدون نقطة.", tapToAward: "اضغط لمنح النقطة",
    noPoint: "بدون نقطة", nextRound: "الجولة التالية",
    scheduledSetup: "جدول ثابت", randomSetup: "جدول عشوائي", startTime: "البداية", endTime: "النهاية",
    scheduledTitle: "تذكيرات مجدولة", scheduledIntro: "تذكيرات يومية بأوقات ثابتة",
    scheduledToggle: "التذكير", scheduledEnable: "تفعيل التذكيرات المجدولة",
    scheduledTimes: "أوقات التذكير", scheduledTimesHint: "اضغط على وقت لتغييره. يمكنك إضافة عدة تذكيرات.",
    randomTitle: "التذكيرات العشوائية", randomIntro: "حدّد الفترة اليومية وعدد التحديات المرسلة",
    randomToggle: "التذكير", randomEnable: "تفعيل التذكيرات العشوائية",
    randomWindowLabel: "الساعات المسموح بها", randomWindowHint: "اختر الفترة التي يمكن أن تصلك فيها التذكيرات العشوائية",
    randomCountLabel: "التحديات العشوائية يومياً", saveFixed: "حفظ الجدول", saveRandom: "حفظ التذكيرات",
    todayAccuracy: "جولات اليوم", settingsIntro: "خصص التطبيق بما يناسبك.", resetWarning: "سيؤدي هذا إلى مسح الإعدادات والسجل المحفوظ.",
    noFilterResults: "لا توجد جولات تطابق عوامل التصفية.", surah: "السورة", ayah: "الآية",
    quickMode: "ابدأ جولة", homeSubtitle: "ممارسة يسيرة للقرآن كل يوم.", filter: "عوامل التصفية",
    competitionModeHint: "اختر فرقاً أو لاعبين أفراداً.",
    questionMinHint: "يلزم عدد {n} جولات على الأقل ليتولى كل مشارك دوره.",
    colorsHint: "يحصل كل مشارك على لون مميز.",
    sessionScore: "{correct} من أصل {total} إجابات صحيحة",
    revealCountsIncorrect: "إظهار الإجابة يُحتسب كمحاولة غير صحيحة.",
  },
};

function readSavedState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const value = JSON.parse(raw) as Partial<AppState>;
    if (value.version !== 1) return defaultState;
    const progress = value.progress && Array.isArray(value.progress.history)
      ? {
          completedCount: Number.isFinite(value.progress.completedCount) ? value.progress.completedCount : 0,
          streakDays: Number.isFinite(value.progress.streakDays) ? value.progress.streakDays : 0,
          history: value.progress.history.filter(isSessionRecord).slice(0, 100),
        }
      : defaultState.progress;
    return {
      ...defaultState,
      ...value,
      language: value.language === "ar" ? "ar" : "en",
      theme: value.theme === "light" || value.theme === "dark" ? value.theme : "system",
      pinnedMode: isPracticeMode(value.pinnedMode) ? value.pinnedMode : null,
      progress,
      challengeConfig: {
        scheduled: {
          enabled: Boolean(value.challengeConfig?.scheduled?.enabled),
          times: (() => {
            const times = Array.isArray(value.challengeConfig?.scheduled?.times)
              ? value.challengeConfig.scheduled.times.filter(validTime)
              : [];
            return times.length > 0 ? [...new Set(times)].sort() : ["08:00", "20:00"];
          })(),
        },
        random: {
          enabled: Boolean(value.challengeConfig?.random?.enabled),
          windowStart: validTime(value.challengeConfig?.random?.windowStart) ? value.challengeConfig.random.windowStart : "08:00",
          windowEnd: validTime(value.challengeConfig?.random?.windowEnd) ? value.challengeConfig.random.windowEnd : "22:00",
          triggersPerDay: Math.max(1, Math.min(4, Number(value.challengeConfig?.random?.triggersPerDay) || 2)),
        },
      },
    };
  } catch (error) {
    console.error("Could not read saved app data", error);
    return defaultState;
  }
}
function isPracticeMode(value: unknown): value is PracticeMode {
  return value === "guessSurah" || value === "missingWord" || value === "session" || value === "competition";
}
function isSessionRecord(value: unknown): value is ChallengeSessionRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<ChallengeSessionRecord>;
  return typeof record.id === "string" && typeof record.endedAt === "string" &&
    ["instant", "scheduled", "random", "wordRecall"].includes(String(record.mode)) &&
    ["correct", "incorrect", "timeout"].includes(String(record.outcome)) &&
    Number.isFinite(record.surahNumber) && Number.isFinite(record.ayahNumber);
}
function validTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
async function getAyah(requireMissingWord = false): Promise<AyahPayload> {
  const data = await import("./data/quranVersesSheet.json");
  const verses = data.default as VerseRow[];
  for (let attempt = 0; attempt < 64; attempt++) {
    const row = verses[Math.floor(Math.random() * verses.length)];
    if (!row) throw new Error("The Quran verse dataset is empty.");
    const surah = SURAH_BY_NUMBER.get(row.suraId);
    if (!surah) throw new Error(`Unknown surah number ${row.suraId}.`);
    const payload = {
      ayahNumber: row.verseId,
      ayahTextArabic: row.verse,
      surahNumber: row.suraId,
      surahNameArabic: surah.name_in_arabic,
      surahNameEnglish: surah.name_in_english,
    };
    if (!requireMissingWord || pickRandomAyahWord(row.verse)) return payload;
  }
  throw new Error("Could not find an Ayah suitable for a missing-word round.");
}
function useRandomAyah(requireMissingWord: boolean, key: number) {
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${Number(requireMissingWord)}:${key}:${attempt}`;
  const [loaded, setLoaded] = useState<{ requestKey: string; ayah: AyahPayload } | null>(null);
  const [failedRequest, setFailedRequest] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    setFailedRequest(null);
    void getAyah(requireMissingWord).then((value) => {
      if (active) setLoaded({ requestKey, ayah: value });
    }).catch((error: unknown) => {
      console.error("Could not load a Quran verse", error);
      if (active) setFailedRequest(requestKey);
    });
    return () => { active = false; };
  }, [requireMissingWord, requestKey]);
  return {
    ayah: loaded?.requestKey === requestKey ? loaded.ayah : null,
    loadError: failedRequest === requestKey,
    retry: () => setAttempt((value) => value + 1),
  };
}
function text(language: Language, key: string, values: Record<string, string | number> = {}) {
  let result = words[language][key] ?? words.en[key] ?? key;
  for (const [name, value] of Object.entries(values)) result = result.replace(`{${name}}`, String(value));
  return result;
}

type AppContextValue = {
  app: AppState;
  setApp: Dispatch<SetStateAction<AppState>>;
  t: (key: string, values?: Record<string, string | number>) => string;
  language: Language;
  colors: AppColors;
  saveRecord: (mode: ChallengeMode, ayah: AyahPayload, outcome: ChallengeOutcome, secondsRemaining: number) => void;
};
const AppContext = createContext<AppContextValue | null>(null);
function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within the app provider.");
  return context;
}

export default function App() {
  const [app, setApp] = useState(readSavedState);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const language = app.languageFollowSystem
    ? (navigator.language.toLowerCase().startsWith("ar") ? "ar" : "en")
    : app.language;
  const dark = app.theme === "dark" || (app.theme === "system" && systemDark);
  const colors = dark ? darkColors : lightColors;
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const change = () => setSystemDark(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.dataset.motion = app.reducedMotion ? "reduce" : "full";
    for (const [name, value] of Object.entries(colors)) {
      document.documentElement.style.setProperty(`--${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, value);
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colors.background);
  }, [language, dark, app.reducedMotion, colors]);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(app)); }
    catch (error) { console.error("Could not save app data", error); }
  }, [app]);
  const t = useCallback((key: string, values?: Record<string, string | number>) => text(language, key, values), [language]);
  const saveRecord = useCallback((mode: ChallengeMode, ayah: AyahPayload, outcome: ChallengeOutcome, secondsRemaining: number) => {
    setApp((previous) => {
      const record: ChallengeSessionRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        endedAt: new Date().toISOString(), mode, outcome, surahNumber: ayah.surahNumber,
        surahNameEnglish: ayah.surahNameEnglish, surahNameArabic: ayah.surahNameArabic,
        ayahNumber: ayah.ayahNumber, secondsRemaining,
      };
      const history = [record, ...previous.progress.history].slice(0, 100);
      return {
        ...previous,
        progress: {
          history,
          completedCount: previous.progress.completedCount + (outcome === "correct" ? 1 : 0),
          streakDays: calculateStreak(history),
        },
      };
    });
  }, []);
  const value = useMemo(() => ({ app, setApp, t, language, colors, saveRecord }), [app, t, language, colors, saveRecord]);
  useBrowserReminders(app.challengeConfig);
  return (
    <AppContext.Provider value={value}>
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<Games />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/schedule/fixed" element={<ScheduleEditor kind="fixed" />} />
          <Route path="/schedule/random" element={<ScheduleEditor kind="random" />} />
          <Route path="/session" element={<SessionSetup />} />
          <Route path="/competition" element={<CompetitionPage />} />
          <Route path="/challenge" element={<ChallengePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppContext.Provider>
  );
}

function calculateStreak(history: ChallengeSessionRecord[]) {
  const correctDays = new Set(history.filter((item) => item.outcome === "correct").map((item) => new Date(item.endedAt).toLocaleDateString()));
  const cursor = new Date();
  if (!correctDays.has(cursor.toLocaleDateString())) cursor.setDate(cursor.getDate() - 1);
  let days = 0;
  while (correctDays.has(cursor.toLocaleDateString())) { days++; cursor.setDate(cursor.getDate() - 1); }
  return days;
}

function useBrowserReminders(config: ChallengeConfig) {
  useEffect(() => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const now = new Date();
    const timers: number[] = [];
    const schedule = (hour: number, minute: number, dayOffset: number, mode: "scheduled" | "random") => {
      const target = new Date(now);
      target.setDate(target.getDate() + dayOffset);
      target.setHours(hour, minute, 0, 0);
      const delay = target.getTime() - now.getTime();
      if (delay <= 0 || delay >= 2_147_000_000) return;
      const id = window.setTimeout(() => {
        const notification = new Notification("Quran Challenge", { body: "A moment for Quran practice is ready." });
        notification.onclick = () => {
          window.focus();
          window.location.assign(`/challenge?mode=${mode}`);
        };
      }, delay);
      timers.push(id);
    };
    if (config.scheduled.enabled) {
      for (let day = 0; day < 7; day++) {
        for (const time of config.scheduled.times) {
          if (!validTime(time)) continue;
          const [hour, minute] = time.split(":").map(Number);
          schedule(hour!, minute!, day, "scheduled");
        }
      }
    }
    if (config.random.enabled && validTime(config.random.windowStart) && validTime(config.random.windowEnd)) {
      const [sh, sm] = config.random.windowStart.split(":").map(Number);
      const [eh, em] = config.random.windowEnd.split(":").map(Number);
      const span = eh * 60 + em - (sh * 60 + sm);
      if (span > 0) {
        for (let day = 0; day < 7; day++) {
          const selected = new Set<number>();
          const targetCount = Math.min(config.random.triggersPerDay, span + 1);
          while (selected.size < targetCount) selected.add(Math.floor(Math.random() * (span + 1)));
          for (const offset of selected) {
            const minuteOfDay = sh! * 60 + sm! + offset;
            schedule(Math.floor(minuteOfDay / 60), minuteOfDay % 60, day, "random");
          }
        }
      }
    }
    return () => timers.forEach(window.clearTimeout);
  }, [config]);
}

function AppShell() {
  const { t, colors, app, setApp } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (!app.onboardingComplete && location.pathname !== "/onboarding") navigate("/onboarding", { replace: true });
  }, [app.onboardingComplete, location.pathname, navigate]);
  useEffect(() => {
    document.title = `${getPageTitle(location.pathname, t)} · ${t("app")}`;
  }, [location.pathname, t]);
  const nav = [
    { to: "/", key: "home", Icon: HomeIcon },
    { to: "/games", key: "games", Icon: Gamepad2 },
    { to: "/schedule", key: "schedule", Icon: CalendarClock },
    { to: "/history", key: "history", Icon: History },
  ];
  return (
    <div className="app-shell" style={{ backgroundColor: colors.background, color: colors.textPrimary }}>
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label={t("app")}><span className="brand-mark"><BookOpen size={19} /></span><span>{t("app")}</span></Link>
        <nav className="primary-nav" aria-label={t("primaryNavigation")}>
          {nav.map(({ to, key, Icon }) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}><Icon size={19} /><span>{t(key)}</span></NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <span className="privacy-mini"><CheckCircle2 size={16} />{languagePrivacy(t("privacy"))}</span>
          <button className="nav-link" onClick={() => navigate("/settings")}><Settings size={19} /><span>{t("settings")}</span></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <span className="topbar-title">{getPageTitle(location.pathname, t)}</span>
          <div className="topbar-actions">
            <button className="icon-button" aria-label={t("language")} title={t("language")} onClick={() => setApp((p) => ({ ...p, languageFollowSystem: false, language: p.language === "en" ? "ar" : "en" }))}><Languages size={18} /><span className="lang-label">{app.language === "en" ? "EN" : "عربي"}</span></button>
            <button className="icon-button settings-shortcut" aria-label={t("settings")} onClick={() => navigate("/settings")}><Settings size={19} /></button>
          </div>
        </header>
        <div className="content"><Outlet /></div>
      </main>
      <nav className="mobile-nav" aria-label={t("primaryNavigation")}>
        {nav.map(({ to, key, Icon }) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}><Icon size={20} /><span>{t(key)}</span></NavLink>)}
      </nav>
    </div>
  );
}
function getPageTitle(path: string, t: AppContextValue["t"]) {
  if (path === "/") return t("home");
  if (path.startsWith("/games")) return t("games");
  if (path.startsWith("/schedule")) return t("schedule");
  if (path.startsWith("/history")) return t("history");
  if (path.startsWith("/settings")) return t("settings");
  if (path === "/competition") return t("competition");
  if (path === "/session") return t("customSession");
  return t("quickPractice");
}
function languagePrivacy(value: string) { return value.length > 58 ? `${value.slice(0, 55)}…` : value; }

function Page({ title, intro, children, actions }: PropsWithChildren<{ title: string; intro?: string; actions?: ReactNode }>) {
  return <section className="page">
    <div className="page-heading"><div><h1>{title}</h1>{intro && <p className="page-intro">{intro}</p>}</div>{actions}</div>{children}
  </section>;
}
function Card({ children, className = "" }: PropsWithChildren<{ className?: string }>) { return <div className={`card ${className}`}>{children}</div>; }
function Button({ children, onClick, variant = "primary", type = "button", disabled = false, ...props }: PropsWithChildren<{ onClick?: () => void; variant?: "primary" | "secondary" | "quiet" | "danger"; type?: "button" | "submit"; disabled?: boolean; "aria-label"?: string }>) {
  return <button type={type} className={`button ${variant}`} onClick={onClick} disabled={disabled} {...props}>{children}</button>;
}
function Field({ label, children }: PropsWithChildren<{ label: string }>) { return <label className="field"><span>{label}</span>{children}</label>; }
function PageBack() {
  const { t } = useApp(); const navigate = useNavigate();
  const back = () => {
    if (typeof window.history.state?.idx === "number" && window.history.state.idx > 0) navigate(-1);
    else navigate("/", { replace: true });
  };
  return <button className="back-button" onClick={back}><ChevronLeft size={17} />{t("back")}</button>;
}
function ModeCard({ mode, title, hint, icon, onClick }: { mode: PracticeMode; title: string; hint: string; icon: ReactNode; onClick: () => void }) {
  const { app, setApp, t, colors } = useApp();
  const selected = app.pinnedMode === mode;
  return <Card className="mode-card">
    <button className="mode-open" onClick={onClick}><span className="mode-icon" style={{ color: colors.primary }} aria-hidden>{icon}</span><span className="mode-copy"><strong>{title}</strong><small>{hint}</small></span><ChevronRight size={19} className="row-chevron" /></button>
    <button className={`pin-button${selected ? " selected" : ""}`} aria-label={t(selected ? "unpin" : "pin")} title={t(selected ? "unpin" : "pin")} onClick={() => setApp((p) => ({ ...p, pinnedMode: selected ? null : mode }))}>{selected ? <Pin size={17} /> : <PinOff size={17} />}</button>
  </Card>;
}
function startMode(mode: PracticeMode, navigate: ReturnType<typeof useNavigate>) {
  if (mode === "guessSurah") navigate("/challenge?mode=instant");
  if (mode === "missingWord") navigate("/challenge?mode=wordRecall&kind=missingWord");
  if (mode === "session") navigate("/session");
  if (mode === "competition") navigate("/competition");
}
function chooseQuestionKind(kinds: ChallengeQuestion[]): ChallengeQuestion {
  return kinds[Math.floor(Math.random() * kinds.length)] ?? "guessSurah";
}

function Onboarding() {
  const { t, colors, app, setApp } = useApp(); const navigate = useNavigate();
  if (app.onboardingComplete) return <Navigate to="/" replace />;
  return <div className="onboarding" style={{ backgroundColor: colors.background }}>
    <div className="onboarding-card"><div className="onboarding-emblem"><BookOpen size={27} /></div><p className="eyebrow">{t("app")}</p><h1>{t("welcome")}</h1><p>{t("welcomeBody")}</p>
      <div className="onboarding-note"><CheckCircle2 size={18} /><span>{t("privacy")}</span></div>
      <Button onClick={() => { setApp((p) => ({ ...p, onboardingComplete: true })); navigate("/", { replace: true }); }}>{t("getStarted")}<ArrowRight size={17} /></Button>
    </div>
  </div>;
}
function Home() {
  const { t, app } = useApp(); const navigate = useNavigate();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayEntries = app.progress.history.filter((record) => new Date(record.endedAt) >= today);
  const accuracy = todayEntries.length ? Math.round(todayEntries.filter((record) => record.outcome === "correct").length / todayEntries.length * 100) : 0;
  const modeTitles: Record<PracticeMode, string> = { guessSurah: t("playSurah"), missingWord: t("missingWord"), session: t("customSession"), competition: t("competition") };
  const modeHints: Record<PracticeMode, string> = { guessSurah: t("practiceHint"), missingWord: t("missingHint"), session: t("customHint"), competition: t("competitionHint") };
  const pinned = app.pinnedMode;
  return <Page title={t("home")} intro={t("homeSubtitle")}>
    <div className="home-metrics">
      <Card className="metric-card streak"><div className="metric-top"><Flame size={19} /><strong>{app.progress.streakDays}</strong></div><span>{t("streak")}</span></Card>
      <Card className="metric-card correct"><div className="metric-top"><CheckCircle2 size={19} /><strong>{app.progress.completedCount}</strong></div><span>{t("correct")}</span></Card>
    </div>
    <button className="featured-action" onClick={() => navigate("/challenge?mode=instant")}><BookOpen size={27} /><span><small>{t("quickPractice")}</small><strong>{t("playSurah")}</strong><span>{t("practiceHint")}</span></span><ArrowRight size={20} /></button>
    <div className="section-head"><h2>{t("today")}</h2></div>
    <Card className="today-panel"><strong>{t("rounds", { rounds: todayEntries.length, accuracy })}</strong><span>{t("todayAccuracy")}</span></Card>
    <div className="section-head"><h2>{t("pinned")}</h2></div>
    {pinned ? <ModeCard mode={pinned} title={modeTitles[pinned]} hint={modeHints[pinned]} icon={<Pin size={21} />} onClick={() => startMode(pinned, navigate)} /> : <button className="choose-pinned" onClick={() => navigate("/games")}><PinOff size={19} /><span><strong>{t("choosePinned")}</strong><small>{t("pinHint")}</small></span><ChevronRight size={19} /></button>}
  </Page>;
}
function Games() {
  const { t } = useApp(); const navigate = useNavigate();
  return <Page title={t("games")} intro={t("gamesSubtitle")}>
    <div className="mode-list">
      <ModeCard mode="guessSurah" title={t("playSurah")} hint={t("practiceHint")} icon={<BookOpen size={21} />} onClick={() => startMode("guessSurah", navigate)} />
      <ModeCard mode="missingWord" title={t("missingWord")} hint={t("missingHint")} icon={<CircleHelp size={21} />} onClick={() => startMode("missingWord", navigate)} />
      <ModeCard mode="session" title={t("customSession")} hint={t("customHint")} icon={<Clock3 size={21} />} onClick={() => startMode("session", navigate)} />
      <ModeCard mode="competition" title={t("competition")} hint={t("competitionHint")} icon={<Trophy size={21} />} onClick={() => startMode("competition", navigate)} />
    </div>
  </Page>;
}

function Schedule() {
  const { t, app } = useApp();
  const rows = [
    ...(app.challengeConfig.scheduled.enabled ? app.challengeConfig.scheduled.times.map((time) => ({ key: `scheduled-${time}`, type: t("scheduledRow"), time })) : []),
    ...(app.challengeConfig.random.enabled ? [{ key: "random", type: t("randomRow"), time: `${app.challengeConfig.random.windowStart} – ${app.challengeConfig.random.windowEnd}` }] : []),
  ];
  return <Page title={t("schedule")}>
    <Card className="schedule-actions">
      <Link className="schedule-link" to="/schedule/fixed"><CalendarClock size={19} /><span>{t("scheduledRow")}</span><ChevronRight size={18} /></Link>
      <Link className="schedule-link" to="/schedule/random"><Shuffle size={19} /><span>{t("randomRow")}</span><ChevronRight size={18} /></Link>
    </Card>
    <h2 className="section-title">{t("upcomingSchedules")}</h2>
    <Card>{rows.length ? rows.map((row) => <div className="schedule-row" key={row.key}><CalendarClock size={18} /><span>{row.type}</span><strong dir="ltr">{row.time}</strong></div>) : <div className="empty-state"><CalendarClock size={22} /><p>{t("noUpcomingSchedules")}</p></div>}</Card>
  </Page>;
}
function TestNotificationButton() {
  const { t } = useApp();
  const [status, setStatus] = useState("");
  const test = async () => {
    if (!("Notification" in window)) {
      setStatus(t("permission"));
      return;
    }
    try {
      const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(t("notificationDenied"));
        return;
      }
      new Notification(t("app"), { body: t("testSent") });
      setStatus(t("testSent"));
    } catch (error) {
      console.error("Could not send test browser notification", error);
      setStatus(t("notificationError"));
    }
  };
  return <div className="test-notification"><Button variant="secondary" onClick={() => void test()}>{t("testNotification")}</Button>{status && <small className="status-text" role="status">{status}</small>}</div>;
}
function ScheduleEditor({ kind }: { kind: "fixed" | "random" }) {
  const { t, app, setApp } = useApp(); const navigate = useNavigate();
  const initial = kind === "fixed" ? app.challengeConfig.scheduled : app.challengeConfig.random;
  const [enabled, setEnabled] = useState(initial.enabled);
  const [times, setTimes] = useState<string[]>(kind === "fixed" ? [...app.challengeConfig.scheduled.times] : []);
  const [start, setStart] = useState(kind === "random" ? app.challengeConfig.random.windowStart : "08:00");
  const [end, setEnd] = useState(kind === "random" ? app.challengeConfig.random.windowEnd : "22:00");
  const [count, setCount] = useState(kind === "random" ? app.challengeConfig.random.triggersPerDay : 2);
  const [error, setError] = useState("");
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (kind === "fixed" && enabled && times.length === 0) { setError(t("noReminders")); return; }
    if (kind === "random" && enabled && (!validTime(start) || !validTime(end) || start >= end)) { setError(t("invalidWindow")); return; }
    setApp((p) => ({
      ...p,
      challengeConfig: kind === "fixed"
        ? { ...p.challengeConfig, scheduled: { enabled, times: [...new Set(times)].sort() } }
        : { ...p.challengeConfig, random: { enabled, windowStart: start, windowEnd: end, triggersPerDay: count } },
    }));
    navigate("/schedule");
  };
  return <Page title={kind === "fixed" ? t("scheduledTitle") : t("randomTitle")} intro={kind === "fixed" ? t("scheduledIntro") : t("randomIntro")} actions={<PageBack />}>
    <form className="form-stack" onSubmit={save}>
      <Card><h2>{kind === "fixed" ? t("scheduledToggle") : t("randomToggle")}</h2><label className="switch-row"><span>{kind === "fixed" ? t("scheduledEnable") : t("randomEnable")}</span><input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /></label></Card>
      {kind === "fixed" ? <Card className="form-stack">
        <h2>{t("scheduledTimes")}</h2>
        <p className="settings-card-copy">{t("scheduledTimesHint")}</p>
        {times.map((time, index) => <div className="time-entry" key={`${index}-${time}`}><input aria-label={`${t("fixed")} ${index + 1}`} type="time" value={time} onChange={(e) => setTimes((old) => old.map((v, i) => i === index ? e.target.value : v))} /><button className="icon-button" type="button" aria-label={t("removeTime")} onClick={() => setTimes((old) => old.filter((_, i) => i !== index))}><X size={18} /></button></div>)}
        <Button variant="secondary" onClick={() => setTimes((old) => [...old, "08:00"])}><Plus size={17} />{t("addTime")}</Button>
      </Card> : <Card className="form-grid">
        <div className="question-kind-select"><strong>{t("randomWindowLabel")}</strong><small className="settings-card-copy">{t("randomWindowHint")}</small></div>
        <Field label={t("startTime")}><input type="time" value={start} onChange={(e) => setStart(e.target.value)} required /></Field>
        <Field label={t("endTime")}><input type="time" value={end} onChange={(e) => setEnd(e.target.value)} required /></Field>
        <div className="question-kind-select"><strong>{t("randomCountLabel")}</strong><div className="count-options">{[1, 2, 3, 4].map((n) => <button type="button" key={n} className={`count-option${count === n ? " active" : ""}`} aria-pressed={count === n} onClick={() => setCount(n)}>{n}</button>)}</div></div>
      </Card>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button type="submit">{kind === "fixed" ? t("saveFixed") : t("saveRandom")}</Button>
    </form>
  </Page>;
}

function HistoryPage() {
  const { t, app, language, colors } = useApp();
  const [outcomeFilter, setOutcomeFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const records = app.progress.history.filter((record) => (outcomeFilter === "all" || record.outcome === outcomeFilter) && (modeFilter === "all" || record.mode === modeFilter));
  const modeName = (mode: ChallengeMode) => {
    if (mode === "wordRecall") return t("missingWord");
    if (mode === "scheduled") return t("fixed");
    if (mode === "random") return t("random");
    return t("playSurah");
  };
  return <Page title={t("historyTitle")} intro={t("historyIntro")}>
    <div className="filters"><label><Filter size={16} /><select aria-label={t("filter")} value={outcomeFilter} onChange={(e) => setOutcomeFilter(e.target.value)}><option value="all">{t("all")}</option><option value="correct">{t("correctResult")}</option><option value="incorrect">{t("incorrect")}</option><option value="timeout">{t("timeout")}</option></select></label><label><select aria-label={t("mode")} value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}><option value="all">{t("allModes")}</option><option value="instant">{t("playSurah")}</option><option value="scheduled">{t("fixed")}</option><option value="random">{t("random")}</option><option value="wordRecall">{t("missingWord")}</option></select></label></div>
    {records.length ? <div className="history-list">{records.map((record) => <Card className="history-card" key={record.id}>
      <div className="history-top"><strong style={{ color: record.outcome === "correct" ? colors.success : colors.danger }}>{t(record.outcome === "correct" ? "correctResult" : record.outcome === "timeout" ? "timeout" : "incorrect")}</strong><span>{modeName(record.mode)}</span></div>
      <time>{new Date(record.endedAt).toLocaleString(language === "ar" ? "ar-u-nu-latn" : undefined, { dateStyle: "medium", timeStyle: "short" })}</time>
      <h3 dir={language === "ar" ? "rtl" : "ltr"}>{language === "ar" ? record.surahNameArabic || record.surahNameEnglish : record.surahNameEnglish}</h3>
      <p>{t("surah")} {record.surahNumber} · {t("ayah")} {record.ayahNumber}</p>
    </Card>)}</div> : <Card className="empty-state"><History size={22} /><p>{app.progress.history.length ? t("noFilterResults") : t("emptyHistory")}</p></Card>}
  </Page>;
}

function SettingsPage() {
  const { t, app, setApp } = useApp(); const [confirm, setConfirm] = useState(false); const [notice, setNotice] = useState("");
  const update = (patch: Partial<AppState>) => setApp((p) => ({ ...p, ...patch }));
  const reset = (resetOnboarding: boolean) => {
    setApp({ ...defaultState, onboardingComplete: !resetOnboarding });
    setConfirm(false);
    setNotice(t("resetDone"));
  };
  return <Page title={t("settings")} intro={t("settingsIntro")} actions={<PageBack />}>
    <Card className="settings-card">
      <h2>{t("preferences")}</h2>
      <div className="setting-row"><span>{t("language")}</span><select value={app.languageFollowSystem ? "system" : app.language} onChange={(e) => update({ languageFollowSystem: e.target.value === "system", language: e.target.value === "ar" ? "ar" : "en" })}><option value="system">{t("followSystem")}</option><option value="en">English</option><option value="ar">العربية</option></select></div>
      <div className="setting-row"><span>{t("theme")}</span><select value={app.theme} onChange={(e) => update({ theme: e.target.value as ThemeSetting })}><option value="system">{t("system")}</option><option value="light">{t("light")}</option><option value="dark">{t("dark")}</option></select></div>
      <label className="switch-row"><span>{t("reducedMotion")}</span><input type="checkbox" checked={app.reducedMotion} onChange={(e) => update({ reducedMotion: e.target.checked })} /></label>
    </Card>
    <Card className="settings-card"><h2>{t("testNotification")}</h2><TestNotificationButton /></Card>
    <Card className="privacy-card"><CheckCircle2 size={20} /><p>{t("privacy")}</p></Card>
    <Card className="settings-card"><h2>{t("reset")}</h2><p>{t("resetWarning")}</p><Button variant="danger" onClick={() => setConfirm(true)}><RotateCcw size={17} />{t("reset")}</Button></Card>
    {notice && <p className="success-message" role="status">{notice}</p>}
    {confirm && <div className="modal-backdrop" role="presentation"><div className="dialog" role="dialog" aria-modal="true" aria-labelledby="reset-heading"><h2 id="reset-heading">{t("reset")}</h2><p>{t("resetConfirm")}</p><div className="dialog-actions"><Button variant="secondary" onClick={() => setConfirm(false)}>{t("cancel")}</Button><Button variant="danger" onClick={() => reset(true)}>{t("reset")}</Button><Button variant="primary" onClick={() => reset(false)}>{t("keepOnboarding")}</Button></div></div></div>}
  </Page>;
}

function SessionSetup() {
  const { t } = useApp(); const navigate = useNavigate();
  const [rounds, setRounds] = useState(5);
  const [kinds, setKinds] = useState<ChallengeQuestion[]>(["guessSurah"]);
  const toggleKind = (kind: ChallengeQuestion) => setKinds((current) => current.includes(kind) ? (current.length === 1 ? current : current.filter((value) => value !== kind)) : [...current, kind]);
  return <Page title={t("customSession")} intro={t("customHint")} actions={<PageBack />}>
    <Card className="form-stack">
      <Field label={t("questionCount")}><input type="number" min={1} max={50} value={rounds} onChange={(e) => setRounds(Math.min(50, Math.max(1, Number(e.target.value) || 1)))} /></Field>
      <strong>{t("questionTypes")}</strong>
      <label className="check-row"><input type="checkbox" checked={kinds.includes("guessSurah")} onChange={() => toggleKind("guessSurah")} />{t("playSurah")}</label>
      <label className="check-row"><input type="checkbox" checked={kinds.includes("missingWord")} onChange={() => toggleKind("missingWord")} />{t("missingWord")}</label>
    </Card>
    <Button onClick={() => navigate(`/challenge?mode=instant&sessionTotal=${rounds}&kinds=${kinds.join(",")}`)}>{t("start")}</Button>
  </Page>;
}
type ChallengeQuestion = "guessSurah" | "missingWord";

function CompetitionPage() {
  const { t } = useApp();
  const [started, setStarted] = useState(false);
  const [kind, setKind] = useState<"teams" | "members">("teams");
  const [names, setNames] = useState(["Team 1", "Team 2"]);
  const [rounds, setRounds] = useState(5);
  const [duration, setDuration] = useState(45);
  const [questionKinds, setQuestionKinds] = useState<CompetitionQuestionType[]>(["guessSurah"]);
  const [config, setConfig] = useState<CompetitionConfig | null>(null);
  if (started && config) return <CompetitionPlay config={config} onExit={() => setStarted(false)} />;
  const add = () => { if (names.length < 8) setNames((all) => [...all, `${kind === "teams" ? t("teamName", { n: all.length + 1 }) : t("playerName", { n: all.length + 1 })}`]); };
  const remove = () => { if (names.length > 2) setNames((all) => all.slice(0, -1)); };
  const begin = () => {
    const participants: CompetitionParticipant[] = names.map((name, index) => ({ id: `${Date.now()}-${index}`, name: name.trim() || `${kind === "teams" ? t("teamName", { n: index + 1 }) : t("playerName", { n: index + 1 })}`, color: assignDistinctColors(names.length)[index] ?? "#286444" }));
    setConfig({ mode: kind, participants, questionCount: Math.max(names.length, rounds), questionDurationSec: duration, questionKinds });
    setStarted(true);
  };
  const toggleQuestion = (question: CompetitionQuestionType) => setQuestionKinds((all) => all.includes(question) ? all.length > 1 ? all.filter((x) => x !== question) : all : [...all, question]);
  return <Page title={t("competition")} intro={t("competitionHint")} actions={<PageBack />}>
    <div className="form-stack">
      <Card className="form-stack">
        <Field label={t("participants")}><select value={kind} onChange={(e) => { const next = e.target.value as "teams" | "members"; setKind(next); const count = next === "teams" ? 2 : 4; setNames(Array.from({ length: count }, (_, index) => `${next === "teams" ? t("teamName", { n: index + 1 }) : t("playerName", { n: index + 1 })}`)); }}><option value="teams">{t("teams")}</option><option value="members">{t("players")}</option></select></Field>
        <p className="settings-card-copy">{t("competitionModeHint")}</p>
        <div className="setting-row"><strong>{t("participants")} ({names.length})</strong><div><Button variant="secondary" onClick={remove} disabled={names.length <= 2}><X size={16} />−</Button> <Button variant="secondary" onClick={add} disabled={names.length >= 8}><Plus size={16} />+</Button></div></div>
        {names.map((name, index) => <Field label={kind === "teams" ? t("teamName", { n: index + 1 }) : t("playerName", { n: index + 1 })} key={index}><input value={name} onChange={(e) => setNames((all) => all.map((v, i) => i === index ? e.target.value : v))} /></Field>)}
        <p className="settings-card-copy">{t("colorsHint")}</p>
      </Card>
      <Card className="form-grid">
        <Field label={t("questionCount")}><input type="number" min={names.length} max={50} value={rounds} onChange={(e) => setRounds(Math.min(50, Math.max(names.length, Number(e.target.value) || names.length)))} /></Field>
        <p className="settings-card-copy">{t("questionMinHint", { n: names.length })}</p>
        <Field label={t("duration")}><input type="number" min={10} max={300} value={duration} onChange={(e) => setDuration(Math.min(300, Math.max(10, Number(e.target.value) || 10)))} /></Field>
        <div className="question-kind-select"><strong>{t("questionTypes")}</strong><label className="check-row"><input type="checkbox" checked={questionKinds.includes("guessSurah")} onChange={() => toggleQuestion("guessSurah")} />{t("playSurah")}</label><label className="check-row"><input type="checkbox" checked={questionKinds.includes("missingWord")} onChange={() => toggleQuestion("missingWord")} />{t("missingWord")}</label></div>
      </Card>
      <Button onClick={begin}>{t("startCompetition")}</Button>
    </div>
  </Page>;
}

function CompetitionPlay({ config, onExit }: { config: CompetitionConfig; onExit: () => void }) {
  const { t } = useApp();
  const [round, setRound] = useState(0);
  const [scores, setScores] = useState<number[]>(config.participants.map(() => 0));
  const [deadline, setDeadline] = useState(() => Date.now() + config.questionDurationSec * 1000);
  const [remaining, setRemaining] = useState(config.questionDurationSec);
  const [questionKind, setQuestionKind] = useState<ChallengeQuestion>(() => chooseQuestionKind(config.questionKinds));
  const { ayah, loadError, retry } = useRandomAyah(questionKind === "missingWord", round);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [resolved, setResolved] = useState(false);
  const [awardRecorded, setAwardRecorded] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [complete, setComplete] = useState(false);
  const participant = config.participants[round % config.participants.length]!;
  const wordPick = useMemo(() => ayah && questionKind === "missingWord" ? pickRandomAyahWord(ayah.ayahTextArabic) : null, [ayah, questionKind]);

  useEffect(() => {
    if (complete || resolved || !ayah) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setResolved(true);
        setRevealAnswer(true);
        setFeedback(t("timeout"));
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [deadline, complete, resolved, t, ayah]);

  useEffect(() => {
    if (!ayah) return;
    setDeadline(Date.now() + config.questionDurationSec * 1000);
    setRemaining(config.questionDurationSec);
  }, [ayah, config.questionDurationSec]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ayah || !answer.trim() || remaining === 0 || resolved) return;
    const correct = questionKind === "guessSurah"
      ? isCorrectSurahAnswer(answer, ayah.surahNumber).ok
      : Boolean(wordPick && normalizeAnswer(answer) === normalizeAnswer(wordPick.word));
    setFeedback(correct ? t("correctFeedback") : t("incorrect"));
    if (correct) {
      setResolved(true);
      setRevealAnswer(true);
    } else if (questionKind === "missingWord") {
      setResolved(true);
      setRevealAnswer(true);
      setFeedback(t("wrongWord", { word: wordPick?.word ?? "" }));
    }
  };

  const reveal = () => {
    if (!ayah || resolved) return;
    setResolved(true);
    setRevealAnswer(true);
    setFeedback(t("revealFeedback", {
      answer: questionKind === "missingWord"
        ? wordPick?.word ?? ""
        : `${ayah.surahNameEnglish} / ${ayah.surahNameArabic}`,
    }));
  };

  const awardPoint = () => {
    if (awardRecorded) return;
    setScores((old) => old.map((score, index) => index === round % old.length ? score + 1 : score));
    setAwardRecorded(true);
  };

  const next = () => {
    if (!awardRecorded) return;
    if (round + 1 >= config.questionCount) { setComplete(true); return; }
    const nextKind = chooseQuestionKind(config.questionKinds);
    setAnswer("");
    setFeedback("");
    setResolved(false);
    setAwardRecorded(false);
    setRevealAnswer(false);
    setQuestionKind(nextKind);
    setRound((value) => value + 1);
    setDeadline(Date.now() + config.questionDurationSec * 1000);
    setRemaining(config.questionDurationSec);
  };

  const maximum = Math.max(...scores);
  const winners = config.participants.filter((_, index) => scores[index] === maximum);
  return <Page title={complete ? t("sessionDone") : t("competition")} intro={complete ? t(winners.length > 1 ? "noWinner" : "winner") : t("round", { n: round + 1, total: config.questionCount })} actions={<PageBack />}>
    <Card className="scoreboard">{config.participants.map((player, index) => <div key={player.id} className={`score-chip${index === round % scores.length && !complete ? " current" : ""}`} style={{ borderColor: player.color }}><span style={{ backgroundColor: player.color }} />{player.name}<strong>{scores[index]}</strong></div>)}</Card>
    {complete ? <Card className="empty-state"><Trophy size={30} /><h2>{winners.map((player) => player.name).join(" / ")}</h2><Button onClick={onExit}>{t("backHome")}</Button></Card> : !ayah ? <Card className="loading-state">{loadError ? <><p>{t("ayahLoadError")}</p><Button variant="secondary" onClick={retry}>{t("retry")}</Button></> : <p>{t("loading")}</p>}</Card> : <Card className="challenge-card">
      <div className="challenge-meta"><span>{participant.name}</span><span className={remaining < 10 ? "timer urgent" : "timer"}><Clock3 size={16} />{remaining}s</span></div>
      <p className="ayah-text" lang="ar" dir="rtl">{questionKind === "missingWord" && wordPick ? maskTokenAt(wordPick.tokens, wordPick.index, "ــــــ") : ayah.ayahTextArabic}</p>
      {revealAnswer && <small className="ayah-reference">{questionKind === "missingWord" ? `${t("missingWord")}: ${wordPick?.word ?? ""}` : `${ayah.surahNameEnglish} / ${ayah.surahNameArabic} · ${t("surah")} ${ayah.surahNumber}`}</small>}
      {!resolved ? <form className="answer-form" onSubmit={submit}><input autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={t(questionKind === "missingWord" ? "wordAnswer" : "enterAnswer")} /><Button type="submit">{t("submit")}</Button></form> : null}
      {!resolved && questionKind === "guessSurah" && <div className="challenge-actions"><Button variant="secondary" onClick={reveal}>{t("reveal")}</Button></div>}
      {feedback && <p className="feedback">{feedback}</p>}
      {resolved && <Card className="award-card"><strong>{t("awardTitle")}</strong><p>{t("awardHint", { name: participant.name })}</p><div className="dialog-actions"><Button variant="secondary" disabled={awardRecorded} onClick={awardPoint}>{t("tapToAward")}</Button><Button variant="quiet" disabled={awardRecorded} onClick={() => setAwardRecorded(true)}>{t("noPoint")}</Button><Button disabled={!awardRecorded} onClick={next}>{t("nextRound")}</Button></div></Card>}
    </Card>}
  </Page>;
}
function normalizeAnswer(value: string) { return value.normalize("NFC").replace(/[\u064B-\u065F\u0670\u0640]/g, "").trim().toLowerCase(); }
function wrapText(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  const rows: string[] = [];
  let line = "";
  for (const word of value.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      rows.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) rows.push(line);
  return rows;
}

function ChallengePage() {
  const { t, language, saveRecord } = useApp(); const [search] = useSearchParams(); const navigate = useNavigate();
  const modeParam = search.get("mode");
  const mode: ChallengeMode = modeParam === "scheduled" || modeParam === "random" || modeParam === "wordRecall" ? modeParam : "instant";
  const total = Math.max(1, Math.min(50, Number(search.get("sessionTotal")) || 1));
  const sessionKinds = (search.get("kinds")?.split(",").filter((kind): kind is ChallengeQuestion => kind === "guessSurah" || kind === "missingWord")) ?? [];
  const isMissing = mode === "wordRecall" || search.get("kind") === "missingWord";
  const isStandaloneWordRecall = mode === "wordRecall";
  const showRoundTimer = !isStandaloneWordRecall;
  const [round, setRound] = useState(1);
  const [actualQuestionKind, setActualQuestionKind] = useState<ChallengeQuestion>(() => isMissing ? "missingWord" : chooseQuestionKind(sessionKinds));
  const { ayah, loadError, retry } = useRandomAyah(actualQuestionKind === "missingWord", round);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackKind, setFeedbackKind] = useState<"success" | "error" | "muted">("muted");
  const [resolved, setResolved] = useState(false);
  const [deadline, setDeadline] = useState(() => Date.now() + 45_000);
  const [remaining, setRemaining] = useState(45);
  const [complete, setComplete] = useState(false);
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);
  const recorded = useRef(false);
  const wordPick = useMemo(() => ayah && actualQuestionKind === "missingWord" ? pickRandomAyahWord(ayah.ayahTextArabic) : null, [ayah, actualQuestionKind]);
  useEffect(() => {
    if (complete || !ayah || !showRoundTimer) return;
    const update = () => {
      if (resolved) return;
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setResolved(true); setFeedbackKind("error"); setFeedback(t("timeout"));
        if (!recorded.current) {
          recorded.current = true;
          saveRecord(mode, ayah, "timeout", 0);
        }
      }
    };
    update();
    const timer = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, [deadline, actualQuestionKind, resolved, mode, ayah, saveRecord, t, complete, showRoundTimer]);
  useEffect(() => {
    if (!ayah || !showRoundTimer) return;
    setDeadline(Date.now() + 45_000);
    setRemaining(45);
  }, [ayah, actualQuestionKind, showRoundTimer]);
  const record = (outcome: ChallengeOutcome, left: number) => {
    if (!ayah || recorded.current) return;
    recorded.current = true;
    saveRecord(mode, ayah, outcome, isStandaloneWordRecall ? 0 : left);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ayah || resolved) return;
    if (!answer.trim()) { setFeedback(t("enterAnswer")); setFeedbackKind("error"); return; }
    const correct = actualQuestionKind === "guessSurah" ? isCorrectSurahAnswer(answer, ayah.surahNumber).ok : Boolean(wordPick && normalizeAnswer(answer) === normalizeAnswer(wordPick.word));
    if (correct) {
      setResolved(true); setFeedbackKind("success"); setFeedback(t(actualQuestionKind === "missingWord" ? "correctWord" : "correctFeedback"));
      if (total > 1) setSessionCorrectCount((count) => count + 1);
      record("correct", remaining);
    } else {
      setFeedbackKind("error"); setFeedback(t(actualQuestionKind === "missingWord" && wordPick ? "wrongWord" : "wrongFeedback", { word: wordPick?.word ?? "" }));
      if (actualQuestionKind === "missingWord") {
        setResolved(true);
        record("incorrect", remaining);
      }
    }
  };
  const reveal = () => {
    if (!ayah || resolved) return;
    const actual = actualQuestionKind === "missingWord" ? wordPick?.word ?? "" : `${ayah.surahNameEnglish} / ${ayah.surahNameArabic}`;
    setResolved(true); setFeedbackKind("muted"); setFeedback(t("revealFeedback", { answer: actual }));
    record("incorrect", remaining);
  };
  const nextRound = () => {
    if (round >= total && !isStandaloneWordRecall) {
      if (total > 1) setComplete(true);
      else navigate("/");
      return;
    }
    const nextKind = isMissing ? "missingWord" : chooseQuestionKind(sessionKinds);
    setAnswer(""); setFeedback(""); setFeedbackKind("muted"); setResolved(false);
    recorded.current = false;
    setActualQuestionKind(nextKind);
    setRound((value) => value + 1); setDeadline(Date.now() + 45_000); setRemaining(45);
  };
  const [shareStatus, setShareStatus] = useState("");
  const share = async () => {
    if (!ayah) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 720;
    const context = canvas.getContext("2d");
    if (!context) { setShareStatus(t("shareFailed")); return; }
    context.font = "500 42px 'Noto Naskh Arabic', 'Traditional Arabic', serif";
    context.direction = "rtl";
    const lines = wrapText(context, ayah.ayahTextArabic, 1000);
    const lineHeight = 75;
    canvas.height = Math.max(720, 255 + lines.length * lineHeight + 145);
    context.fillStyle = "#F7F6F1";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#FFFEFC";
    context.fillRect(48, 48, canvas.width - 96, canvas.height - 96);
    context.fillStyle = "#286444";
    context.font = "500 28px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(t("app"), canvas.width / 2, 128);
    context.fillStyle = "#20251F";
    context.font = "500 42px 'Noto Naskh Arabic', 'Traditional Arabic', serif";
    context.direction = "rtl";
    const startY = 220;
    lines.forEach((line, index) => context.fillText(line, canvas.width / 2, startY + index * lineHeight));
    context.direction = "ltr";
    context.fillStyle = "#586258";
    context.font = "400 24px system-ui, sans-serif";
    context.fillText(`${language === "ar" ? ayah.surahNameArabic : ayah.surahNameEnglish} · ${t("ayah")} ${ayah.ayahNumber}`, canvas.width / 2, canvas.height - 100);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) { setShareStatus(t("shareFailed")); return; }
    const file = new File([blob], "quran-challenge-ayah.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      try { await navigator.share({ title: t("app"), files: [file] }); }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; setShareStatus(t("shareFailed")); }
      return;
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = file.name; anchor.click();
    URL.revokeObjectURL(url);
    setShareStatus(t("shareAyah"));
  };
  if (complete) return <Page title={t("sessionDone")} intro={t("sessionScore", { correct: sessionCorrectCount, total })} actions={<PageBack />}><Card className="empty-state"><CheckCircle2 size={26} /><p>{t("sessionDone")}</p><strong>{t("sessionScore", { correct: sessionCorrectCount, total })}</strong><Button onClick={() => navigate("/")}>{t("backHome")}</Button></Card></Page>;
  if (!ayah) return <Page title={actualQuestionKind === "missingWord" ? t("missingWord") : t("playSurah")} intro={t(actualQuestionKind === "missingWord" ? "missingHint" : "practiceHint")} actions={<PageBack />}><Card className="loading-state">{loadError ? <><p>{t("ayahLoadError")}</p><Button variant="secondary" onClick={retry}>{t("retry")}</Button></> : <p>{t("loading")}</p>}</Card></Page>;
  return <Page title={actualQuestionKind === "missingWord" ? t("missingWord") : t("playSurah")} intro={total > 1 ? `${t("round", { n: round, total })} · ${t("sessionScore", { correct: sessionCorrectCount, total })}` : t(actualQuestionKind === "missingWord" ? "missingHint" : "practiceHint")} actions={<PageBack />}>
    <Card className="challenge-card">
      {actualQuestionKind === "missingWord" && <span className="eyebrow">{t("missingPrompt")}</span>}
      {showRoundTimer && <div className="challenge-meta"><span>{t("timeLeft")}</span><span className={`timer${remaining < 10 ? " urgent" : ""}`}><Clock3 size={16} />{remaining}s</span></div>}
      <p className="ayah-text" lang="ar" dir="rtl">{actualQuestionKind === "missingWord" && wordPick ? maskTokenAt(wordPick.tokens, wordPick.index, "ــــــ") : ayah.ayahTextArabic}</p>
      <small className="ayah-reference">{actualQuestionKind === "missingWord" ? `${t("surah")} ${language === "ar" ? ayah.surahNameArabic : ayah.surahNameEnglish} · ${t("ayah")} ${ayah.ayahNumber}` : t("enterAnswer")}</small>
      <form className="answer-form" onSubmit={submit}>
        <input autoComplete="off" disabled={resolved} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={t(actualQuestionKind === "missingWord" ? "wordAnswer" : "enterAnswer")} dir={actualQuestionKind === "missingWord" ? "rtl" : "auto"} />
        {!resolved && <Button type="submit">{t("submit")}</Button>}
      </form>
      <div className="challenge-actions">
        {!resolved && <Button variant="secondary" onClick={reveal}>{t("reveal")}</Button>}
        {resolved && <Button onClick={nextRound}>{isStandaloneWordRecall || round < total ? t("next") : total > 1 ? t("sessionDone") : t("backHome")}</Button>}
        <Button variant="quiet" onClick={() => void share()}><BookOpen size={16} />{t("shareAyah")}</Button>
      </div>
      {feedback && <p className={`feedback ${feedbackKind}`} role="status">{feedback}</p>}
      {resolved && feedbackKind === "muted" && <p className="challenge-footnote">{t("revealCountsIncorrect")}</p>}
      {shareStatus && <p className="status-text" role="status">{shareStatus}</p>}
    </Card>
    {total === 1 && <p className="challenge-footnote"><Check size={15} />{t("privacy")}</p>}
  </Page>;
}
