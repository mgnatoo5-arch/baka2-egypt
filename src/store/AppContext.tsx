import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AiDisclosureEntry,
  AssessmentScores,
  BacklogDayPlan,
  BacklogItem,
  CORE_SUBJECTS,
  PriorityLevel,
  StudyTask,
  StudyTaskType,
  Subject,
  TRACKS,
  TrackId,
  buildStarterTasks,
  defaultAssessments,
} from '../data/baccalaureate';

const STORAGE_KEY = '@baka2_egypt_bac_v1';

export interface AppState {
  trackId: TrackId;
  electiveId: string;
  tasks: StudyTask[];
  backlog: BacklogItem[];
  backlogDays: number;
  backlogHoursPerDay: number;
  backlogPlan: BacklogDayPlan[];
  researchPhasesDone: number[];
  researchQuestion: string;
  reportWordCounts: Record<string, number>;
  aiLog: AiDisclosureEntry[];
  assessments: Record<string, AssessmentScores>;
  scoreSim: { arabic: number; lang1: number; history: number; elective: number };
  pomoSessions: number;
}

const initialState: AppState = {
  trackId: 'engineering',
  electiveId: 'programming',
  tasks: buildStarterTasks('engineering', 'programming'),
  backlog: [
    { id: 'b1', subjectId: 'arabic', lesson: 'النصوص المتحررة (الوحدة الأولى)', hours: 1.5, priority: 'high', done: false },
    { id: 'b2', subjectId: 'history', lesson: 'تحليل وثائق الفصل الثاني — التاريخ المصري', hours: 2, priority: 'medium', done: false },
    { id: 'b3', subjectId: 'programming', lesson: 'أساسيات الخوارزميات ومراجعة التقييم الأسبوعي', hours: 2, priority: 'high', done: false },
  ],
  backlogDays: 5,
  backlogHoursPerDay: 2.5,
  backlogPlan: [],
  researchPhasesDone: [1],
  researchQuestion: 'ما مستوى وعي طلاب مدرستنا بمخاطر الاعتماد على إجابات الذكاء الاصطناعي دون تحقق؟',
  reportWordCounts: {
    cover: 180,
    intro: 400,
    questions: 220,
    lit: 450,
    method: 0,
    results: 0,
    discussion: 0,
    conclusion: 0,
    appendix: 0,
  },
  aiLog: [
    {
      id: 'ai1',
      tool: 'أداة ذكاء اصطناعي',
      purpose: 'اقتراح كلمات بحث وتنظيم محاور التقرير',
      verified: 'تمت مقارنة المصادر يدويًا بمواقع رسمية',
    },
  ],
  assessments: {
    arabic: { project: 12, weekly: 14, homework: 12, behavior: 9, month1: 15, month2: 0 },
    lang1: { project: 11, weekly: 12, homework: 10, behavior: 8, month1: 13, month2: 0 },
    history: { project: 10, weekly: 11, homework: 9, behavior: 9, month1: 12, month2: 0 },
    programming: { project: 14, weekly: 16, homework: 13, behavior: 10, month1: 17, month2: 0 },
  },
  scoreSim: { arabic: 88, lang1: 86, history: 84, elective: 92 },
  pomoSessions: 0,
};

interface AppContextValue {
  state: AppState;
  loaded: boolean;
  activeSubjects: Subject[];
  getSubject: (id: string) => Subject;
  setTrack: (trackId: TrackId, electiveId: string) => void;
  toggleTask: (id: string) => void;
  addTask: (title: string, subjectId: string, day: string, type: StudyTaskType) => void;
  deleteTask: (id: string) => void;
  addBacklog: (lesson: string, subjectId: string, hours: number, priority: PriorityLevel) => void;
  toggleBacklog: (id: string) => void;
  deleteBacklog: (id: string) => void;
  setBacklogConfig: (days: number, hoursPerDay: number) => void;
  generateBacklogPlan: () => void;
  clearBacklogPlan: () => void;
  toggleResearchPhase: (id: number) => void;
  setResearchQuestion: (q: string) => void;
  setWordCount: (sectionId: string, words: number) => void;
  addAiLog: (tool: string, purpose: string, verified: string) => void;
  setAssessmentValue: (subjectId: string, key: keyof AssessmentScores, value: number) => void;
  getAssessment: (subjectId: string) => AssessmentScores;
  setScoreSim: (key: keyof AppState['scoreSim'], value: number) => void;
  incrementPomoSessions: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(initialState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setState({ ...initialState, ...(JSON.parse(raw) as Partial<AppState>) });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const persist = (updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const track = TRACKS[state.trackId];
  const elective = track.electives.find((e) => e.id === state.electiveId) ?? track.electives[0];
  const activeSubjects: Subject[] = [...CORE_SUBJECTS, { ...elective, isCore: false }];

  const getSubject = (id: string): Subject =>
    activeSubjects.find((s) => s.id === id) ?? activeSubjects[activeSubjects.length - 1];

  const value: AppContextValue = {
    state,
    loaded,
    activeSubjects,
    getSubject,
    setTrack: (trackId, electiveId) =>
      persist((prev) => {
        const changed = prev.trackId !== trackId || prev.electiveId !== electiveId;
        return {
          ...prev,
          trackId,
          electiveId,
          tasks: changed ? buildStarterTasks(trackId, electiveId) : prev.tasks,
        };
      }),
    toggleTask: (id) =>
      persist((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      })),
    addTask: (title, subjectId, day, type) =>
      persist((prev) => ({
        ...prev,
        tasks: [
          { id: `t_${Date.now()}`, title, subjectId, day, type, mins: 45, done: false },
          ...prev.tasks,
        ],
      })),
    deleteTask: (id) =>
      persist((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      })),
    addBacklog: (lesson, subjectId, hours, priority) =>
      persist((prev) => ({
        ...prev,
        backlog: [
          { id: `b_${Date.now()}`, lesson, subjectId, hours, priority, done: false },
          ...prev.backlog,
        ],
      })),
    toggleBacklog: (id) =>
      persist((prev) => ({
        ...prev,
        backlog: prev.backlog.map((b) => (b.id === id ? { ...b, done: !b.done } : b)),
      })),
    deleteBacklog: (id) =>
      persist((prev) => ({
        ...prev,
        backlog: prev.backlog.filter((b) => b.id !== id),
        backlogPlan: prev.backlogPlan
          .map((d) => ({ ...d, items: d.items.filter((it) => it.id !== id) }))
          .filter((d) => d.items.length > 0),
      })),
    setBacklogConfig: (days, hoursPerDay) =>
      persist((prev) => ({ ...prev, backlogDays: days, backlogHoursPerDay: hoursPerDay })),
    generateBacklogPlan: () =>
      persist((prev) => {
        const rank: Record<PriorityLevel, number> = { high: 0, medium: 1, low: 2 };
        const pending = prev.backlog
          .filter((b) => !b.done)
          .sort((a, b) => rank[a.priority] - rank[b.priority] || b.hours - a.hours);

        if (pending.length === 0) return { ...prev, backlogPlan: [] };

        const days = Math.max(1, prev.backlogDays || 5);
        const cap = Math.max(0.5, prev.backlogHoursPerDay || 2);
        const plan: BacklogDayPlan[] = Array.from({ length: days }, (_, i) => ({
          dayNumber: i + 1,
          label: i === 0 ? 'اليوم الأول (النهاردة)' : i === 1 ? 'اليوم الثاني (بكرة)' : `اليوم ${i + 1}`,
          usedHours: 0,
          items: [],
        }));

        pending.forEach((item) => {
          let target = plan.find((d) => d.usedHours + item.hours <= cap + 0.01);
          if (!target) {
            target = plan.reduce((min, d) => (d.usedHours < min.usedHours ? d : min), plan[0]);
          }
          target.items.push({
            id: item.id,
            subjectId: item.subjectId,
            lesson: item.lesson,
            hours: item.hours,
            priority: item.priority,
          });
          target.usedHours = Math.round((target.usedHours + item.hours) * 10) / 10;
        });

        return { ...prev, backlogPlan: plan.filter((d) => d.items.length > 0) };
      }),
    clearBacklogPlan: () => persist((prev) => ({ ...prev, backlogPlan: [] })),
    toggleResearchPhase: (id) =>
      persist((prev) => {
        const exists = prev.researchPhasesDone.includes(id);
        return {
          ...prev,
          researchPhasesDone: exists
            ? prev.researchPhasesDone.filter((x) => x !== id)
            : [...prev.researchPhasesDone, id],
        };
      }),
    setResearchQuestion: (q) => persist((prev) => ({ ...prev, researchQuestion: q })),
    setWordCount: (sectionId, words) =>
      persist((prev) => ({
        ...prev,
        reportWordCounts: { ...prev.reportWordCounts, [sectionId]: Math.max(0, words) },
      })),
    addAiLog: (tool, purpose, verified) =>
      persist((prev) => ({
        ...prev,
        aiLog: [...prev.aiLog, { id: `ai_${Date.now()}`, tool, purpose, verified }],
      })),
    getAssessment: (subjectId) => state.assessments[subjectId] ?? defaultAssessments(),
    setAssessmentValue: (subjectId, key, value) =>
      persist((prev) => ({
        ...prev,
        assessments: {
          ...prev.assessments,
          [subjectId]: {
            ...(prev.assessments[subjectId] ?? defaultAssessments()),
            [key]: value,
          },
        },
      })),
    setScoreSim: (key, value) =>
      persist((prev) => ({ ...prev, scoreSim: { ...prev.scoreSim, [key]: value } })),
    incrementPomoSessions: () => persist((prev) => ({ ...prev, pomoSessions: prev.pomoSessions + 1 })),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
