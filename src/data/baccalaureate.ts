export type TrackId = 'medicine' | 'engineering' | 'business' | 'arts';
export type StudyTaskType = 'mcq' | 'essay' | 'assessment';
export type PriorityLevel = 'high' | 'medium' | 'low';

export interface Subject {
  id: string;
  name: string;
  short: string;
  icon: string;
  maxScore: number;
  isCore?: boolean;
}

export interface Track {
  id: TrackId;
  name: string;
  icon: string;
  grade3Subjects: string;
  colleges: string;
  electives: Subject[];
  importantNote: string;
}

export interface AssessmentScores {
  project: number;
  weekly: number;
  homework: number;
  behavior: number;
  month1: number;
  month2: number;
}

export interface StudyTask {
  id: string;
  day: string;
  subjectId: string;
  title: string;
  type: StudyTaskType;
  mins: number;
  done: boolean;
}

export interface BacklogItem {
  id: string;
  subjectId: string;
  lesson: string;
  hours: number;
  priority: PriorityLevel;
  done: boolean;
}

export interface BacklogDayPlan {
  dayNumber: number;
  label: string;
  usedHours: number;
  items: Pick<BacklogItem, 'id' | 'subjectId' | 'lesson' | 'hours' | 'priority'>[];
}

export interface AiDisclosureEntry {
  id: string;
  tool: string;
  purpose: string;
  verified: string;
}

export const DAYS_AR = [
  'السبت',
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
] as const;

/**
 * المواد الأساسية المشتركة في الصف الثاني البكالوريا المصرية لجميع المسارات (300 درجة).
 */
export const CORE_SUBJECTS: Subject[] = [
  { id: 'arabic', name: 'اللغة العربية', short: 'عربي', icon: '📖', maxScore: 100, isCore: true },
  { id: 'lang1', name: 'اللغة الأجنبية الأولى', short: 'لغة أولى', icon: '🌐', maxScore: 100, isCore: true },
  { id: 'history', name: 'التاريخ المصري', short: 'تاريخ مصري', icon: '🏛️', maxScore: 100, isCore: true },
];

export const EXTRA_SUBJECTS = [
  { id: 'finance', name: 'الثقافة المالية', note: 'مادة أساسية خارج المجموع' },
  { id: 'pe', name: 'التربية الرياضية', note: 'نشاط عملي خارج المجموع' },
];

/**
 * المسارات الأربعة الرسمية في نظام البكالوريا المصرية — الصف الثاني 2026/2027.
 */
export const TRACKS: Record<TrackId, Track> = {
  medicine: {
    id: 'medicine',
    name: 'الطب وعلوم الحياة',
    icon: '🩺',
    grade3Subjects: 'الأحياء والكيمياء (مستوى متقدم)',
    colleges: 'الطب، الصيدلة، الأسنان، العلاج الطبيعي، الطب البيطري، العلوم',
    electives: [
      { id: 'physics', name: 'الفيزياء', short: 'فيزياء', icon: '⚡', maxScore: 100 },
      { id: 'math', name: 'الرياضيات', short: 'رياضيات', icon: '📐', maxScore: 100 },
    ],
    importantNote: 'اختيارك بين الفيزياء أو الرياضيات في تانية لا يغلق عليك أي كلية داخل المسار.',
  },
  engineering: {
    id: 'engineering',
    name: 'الهندسة وعلوم الحاسب',
    icon: '💻',
    grade3Subjects: 'الرياضيات والفيزياء (مستوى متقدم)',
    colleges: 'الهندسة، الحاسبات والذكاء الاصطناعي، التخطيط العمراني، الفنون التطبيقية',
    electives: [
      { id: 'programming', name: 'البرمجة والذكاء الاصطناعي', short: 'برمجة وAI', icon: '🤖', maxScore: 100 },
      { id: 'chemistry', name: 'الكيمياء', short: 'كيمياء', icon: '🧪', maxScore: 100 },
    ],
    importantNote: 'المشروع البحثي لمادة البرمجة والذكاء الاصطناعي عليه 15 درجة على مدار 6 مراحل.',
  },
  business: {
    id: 'business',
    name: 'الأعمال',
    icon: '📊',
    grade3Subjects: 'الاقتصاد (مستوى متقدم) والرياضيات',
    colleges: 'التجارة، الاقتصاد والعلوم السياسية، الحقوق، الإعلام، السياحة والفنادق',
    electives: [
      { id: 'accounting', name: 'المحاسبة', short: 'محاسبة', icon: '🧮', maxScore: 100 },
      { id: 'management', name: 'إدارة الأعمال', short: 'إدارة أعمال', icon: '💼', maxScore: 100 },
    ],
    importantNote: 'مسار عملي حديث يربط الدراسة بمهارات إدارة الأعمال وسوق العمل.',
  },
  arts: {
    id: 'arts',
    name: 'الآداب والفنون',
    icon: '🎨',
    grade3Subjects: 'الجغرافيا (مستوى متقدم) والإحصاء',
    colleges: 'الآداب، الألسن، الحقوق، الإعلام، الفنون الجميلة، التربية',
    electives: [
      { id: 'lang2', name: 'اللغة الأجنبية الثانية', short: 'لغة ثانية', icon: '🗣️', maxScore: 100 },
      { id: 'psychology', name: 'علم النفس', short: 'علم نفس', icon: '🧠', maxScore: 100 },
    ],
    importantNote: 'تنبيه مهم: لو ناوي كلية الألسن لازم تختار اللغة الأجنبية الثانية في تانية!',
  },
};

/**
 * توزيع الـ 100 درجة للتقييمات والأداءات — شرط الـ 60% لدخول الفرصة الأولى.
 */
export const ASSESSMENT_WEIGHTS: { key: keyof AssessmentScores; label: string; max: number }[] = [
  { key: 'project', label: 'المشروع البحثي', max: 15 },
  { key: 'weekly', label: 'التقييم الأسبوعي', max: 20 },
  { key: 'homework', label: 'الأداء المنزلي والحصة', max: 15 },
  { key: 'behavior', label: 'السلوك والمواظبة', max: 10 },
  { key: 'month1', label: 'التقييم الشهري الأول', max: 20 },
  { key: 'month2', label: 'التقييم الشهري الثاني', max: 20 },
];

export const RESEARCH_PHASES = [
  { id: 1, title: 'التهيئة وإعداد الخطة', dates: '15 نوفمبر – 10 ديسمبر 2026', deliverable: 'المشكلة، السؤال البحثي الرئيسي، والمنهجية.' },
  { id: 2, title: 'جمع المادة العلمية', dates: '13 – 31 ديسمبر 2026', deliverable: 'مصادر موثوقة وبيانات متحقَّق منها.' },
  { id: 3, title: 'التغذية الراجعة والتطبيق', dates: '1 – 15 يناير 2027', deliverable: 'مراجعة المعلم وتطبيق التعديلات وتوثيقها.' },
  { id: 4, title: 'التحليل والنتائج', dates: '16 يناير – 15 فبراير 2027', deliverable: 'تحليل الأدلة، استنتاجات، وتوصيات عملية.' },
  { id: 5, title: 'المنتج النهائي', dates: '16 فبراير – 15 مارس 2027', deliverable: 'التقرير النهائي الموثّق (3000–5000 كلمة) + العرض.' },
  { id: 6, title: 'العرض التقديمي والمناقشة', dates: '16 – 31 مارس 2027', deliverable: 'تقديم ~15 شريحة، مناقشة المعلم، وتقييم ذاتي.' },
];

export const REPORT_SECTIONS = [
  { id: 'cover', title: '1. الغلاف والملخص', targetWords: 200, tip: 'العنوان، أسماء الفريق، السؤال البحثي، وملخص موجز للبحث.' },
  { id: 'intro', title: '2. المقدمة والمشكلة', targetWords: 450, tip: 'السياق ولماذا هذه المشكلة تستحق الدراسة.' },
  { id: 'questions', title: '3. الأسئلة والأهداف', targetWords: 250, tip: 'سؤال رئيسي محدد + أسئلة فرعية + 2–4 أهداف قابلة للقياس.' },
  { id: 'lit', title: '4. المادة العلمية والمراجع', targetWords: 900, tip: 'خلفية من مصادر موثّقة (العنوان، الجهة، التاريخ، الرابط).' },
  { id: 'method', title: '5. المنهج والإجراءات', targetWords: 450, tip: 'وصفي أو وثائقي أو مسحي؟ العينة، الأداة، وحدود الدراسة.' },
  { id: 'results', title: '6. النتائج', targetWords: 600, tip: 'جداول ورسوم بيانية ووصف موضوعي.' },
  { id: 'discussion', title: '7. المناقشة', targetWords: 550, tip: 'مقارنة النتائج بالسؤال البحثي والمصادر وحدود الدراسة.' },
  { id: 'conclusion', title: '8. الاستنتاج والتوصيات', targetWords: 350, tip: 'إجابة مباشرة على السؤال وتوصيات قابلة للتنفيذ.' },
  { id: 'appendix', title: '9. الملاحق والإفصاح', targetWords: 250, tip: 'الاستبيان، سجل المساهمات، وإفصاح استخدام الذكاء الاصطناعي.' },
];

export const SLIDE_GUIDE = [
  'شريحة 1–2: الغلاف، عنوان البحث، وأسماء الفريق والأدوار',
  'شريحة 3–4: مشكلة البحث وأهميتها والسياق',
  'شريحة 5–6: السؤال الرئيسي، الأسئلة الفرعية، والأهداف',
  'شريحة 7–8: المنهجية وأهم المصادر الموثّقة',
  'شريحة 9–11: أبرز النتائج الحقيقية (رسوم بيانية وجداول)',
  'شريحة 12–13: الاستنتاج والتوصيات وحدود الدراسة',
  'شريحة 14–15: المراجع وإفصاح أدوات الذكاء الاصطناعي + شكرًا',
];

export const DEFENSE_QUESTIONS = [
  'إيه دور كل عضو في الفريق بالتحديد، ومساهمتك الفردية كانت إيه؟',
  'ليه اخترتوا المنهج ده (وصفي/وثائقي/استبيان) ومش غيره؟',
  'إزاي اتأكدتوا إن المصادر اللي اعتمدتوا عليها موثوقة ومش كلام عام؟',
  'إيه أقوى دليل في بحثكم بيدعم الاستنتاج النهائي؟',
  'استخدمتوا الذكاء الاصطناعي إزاي؟ وإزاي اتحققتوا من كلامه؟',
  'لو هتعيدوا البحث تاني، إيه الحاجة اللي كنتوا هتعدلوها؟',
];

export const DEFAULT_TEAM = [
  { id: 'm1', name: 'الطالب 1 (قائد الفريق)', role: 'التنسيق، التقرير النهائي، وضبط المراجع' },
  { id: 'm2', name: 'الطالب 2', role: 'البحث في التطور التقني وحدود القدرات' },
  { id: 'm3', name: 'الطالب 3', role: 'تحليل التطبيقات في الصحة والتعليم والنقل' },
  { id: 'm4', name: 'الطالب 4', role: 'التحيز، الخصوصية، والشفافية والأخلاقيات' },
  { id: 'm5', name: 'الطالب 5', role: 'التشريعات والمبادئ + إعداد شرائح العرض' },
];

export function defaultAssessments(): AssessmentScores {
  return { project: 12, weekly: 14, homework: 11, behavior: 9, month1: 14, month2: 0 };
}

export function buildStarterTasks(trackId: TrackId, electiveId: string): StudyTask[] {
  const track = TRACKS[trackId];
  const elec = track.electives.find(e => e.id === electiveId) ?? track.electives[0];
  return [
    { id: 't1', day: 'السبت', subjectId: 'arabic', title: 'مراجعة درس نحو + حل 10 أسئلة اختيار من متعدد', type: 'mcq', mins: 45, done: false },
    { id: 't2', day: 'السبت', subjectId: elec.id, title: `تطبيق عملي على وحدة ${elec.short} (أسئلة مقالية)`, type: 'essay', mins: 60, done: false },
    { id: 't3', day: 'الأحد', subjectId: 'lang1', title: 'حفظ كلمات الوحدة + قطعة فهم وتدريب ترجمة', type: 'mcq', mins: 45, done: true },
    { id: 't4', day: 'الأحد', subjectId: 'history', title: 'تلخيص محور من التاريخ المصري + سؤال مقالي تحليلي', type: 'essay', mins: 50, done: false },
    { id: 't5', day: 'الاثنين', subjectId: elec.id, title: `حل تقييم أسبوعي سابق في ${elec.short}`, type: 'assessment', mins: 40, done: false },
    { id: 't6', day: 'الثلاثاء', subjectId: 'arabic', title: 'نصوص متحررة + كتابة فقرة مقالية بالمعايير الجديدة', type: 'essay', mins: 55, done: false },
    { id: 't7', day: 'الأربعاء', subjectId: 'lang1', title: 'جرامر الوحدة + حل نموذج 50% مقالي و50% MCQ', type: 'mcq', mins: 50, done: false },
    { id: 't8', day: 'الخميس', subjectId: 'history', title: 'خريطة ذهنية للأحداث الرئيسية + أسئلة استنتاج', type: 'essay', mins: 45, done: false },
    { id: 't9', day: 'الجمعة', subjectId: 'arabic', title: 'مراجعة أخطاء الأسبوع وتقفيل التقييمات الأسبوعية', type: 'assessment', mins: 60, done: false },
  ];
}

export function getAssessmentTotal(scores: AssessmentScores): number {
  return ASSESSMENT_WEIGHTS.reduce((sum, w) => sum + (scores[w.key] ?? 0), 0);
}
