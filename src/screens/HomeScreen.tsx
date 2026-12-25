import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EXTRA_SUBJECTS, RESEARCH_PHASES, TRACKS, getAssessmentTotal } from '../data/baccalaureate';
import { useApp } from '../store/AppContext';
import { ThemePalette } from '../theme/colors';
import { ProgressBar } from '../components/ProgressBar';

export type TabKey = 'home' | 'study' | 'backlog' | 'research' | 'guide';

interface HomeScreenProps {
  theme: ThemePalette;
  onNavigate: (tab: TabKey) => void;
  onOpenPractice: () => void;
}

function getDaysUntilMayExam(): number {
  const target = new Date('2027-05-15T09:00:00').getTime();
  return Math.max(0, Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24)));
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ theme, onNavigate, onOpenPractice }) => {
  const { state, activeSubjects, getAssessment, getSubject, toggleTask } = useApp();
  const track = TRACKS[state.trackId];
  const elective = activeSubjects[3];
  const daysLeft = getDaysUntilMayExam();

  const studyDone = state.tasks.filter((t) => t.done).length;
  const studyPct = state.tasks.length ? Math.round((studyDone / state.tasks.length) * 100) : 0;
  const pendingBacklog = state.backlog.filter((b) => !b.done);
  const pendingHours = Math.round(pendingBacklog.reduce((s, b) => s + b.hours, 0) * 10) / 10;
  const safeSubjects = activeSubjects.filter((s) => getAssessmentTotal(getAssessment(s.id)) >= 60).length;
  const researchPct = Math.round((state.researchPhasesDone.length / RESEARCH_PHASES.length) * 100);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={[styles.pill, { backgroundColor: `${theme.primary}18` }]}>
              <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>
                {track.icon} مسار {track.name}
              </Text>
            </View>
            <Text style={[styles.h1, { color: theme.text }]}>أهلاً يا بطل تانية بكالوريا 👋</Text>
            <Text style={[styles.meta, { color: theme.muted }]}>
              تخصصك: {elective.name} • المجموع: 400 من 600
            </Text>
          </View>
          <View style={[styles.countBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.countNum, { color: theme.primary }]}>{daysLeft}</Text>
            <Text style={{ fontSize: 12, color: theme.muted }}>يوم لمايو*</Text>
          </View>
        </View>

        <View style={[styles.kpiRow, { borderColor: theme.border }]}>
          <View style={[styles.kpi, { backgroundColor: theme.surface }]}>
            <Text style={[styles.kpiVal, { color: theme.text }]}>{studyPct}%</Text>
            <Text style={[styles.kpiLabel, { color: theme.muted }]}>خطة الأسبوع</Text>
          </View>
          <View style={[styles.kpi, { backgroundColor: theme.surface }]}>
            <Text style={[styles.kpiVal, { color: safeSubjects < 4 ? theme.warning : theme.success }]}>
              {safeSubjects}/4
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.muted }]}>مواد ≥ 60%</Text>
          </View>
          <View style={[styles.kpi, { backgroundColor: theme.surface }]}>
            <Text style={[styles.kpiVal, { color: theme.text }]}>{researchPct}%</Text>
            <Text style={[styles.kpiLabel, { color: theme.muted }]}>المشروع</Text>
          </View>
        </View>
        <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
          * موعد الفرصة الأولى الرسمي في مايو (راجع مدرستك للتاريخ النهائي).
        </Text>
      </View>

      {safeSubjects < 4 && (
        <Pressable
          onPress={() => onNavigate('guide')}
          style={[styles.alertCard, { backgroundColor: `${theme.warning}1A`, borderColor: `${theme.warning}66` }]}
        >
          <Text style={[styles.alertTitle, { color: theme.text }]}>⚠️ تذكير شرط الـ 60% لدخول امتحان مايو</Text>
          <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right', lineHeight: 18 }}>
            لازم تنجز 60% على الأقل من التقييمات الأسبوعية والشهرية في كل مادة عشان تدخل الفرصة الأولى المجانية.
          </Text>
          <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '700', textAlign: 'right' }}>
            افتح حاسبة الـ 60% الآن ←
          </Text>
        </Pressable>
      )}

      <View style={styles.quickRow}>
        <Pressable
          onPress={() => onNavigate('backlog')}
          style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <View style={styles.spaceBetween}>
            <Text style={{ fontSize: 20 }}>🔥</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.danger }}>{pendingBacklog.length} درس</Text>
          </View>
          <Text style={[styles.quickTitle, { color: theme.text }]}>لمّ التراكمات</Text>
          <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>{pendingHours} ساعة متبقية</Text>
        </Pressable>

        <Pressable
          onPress={() => onNavigate('research')}
          style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <View style={styles.spaceBetween}>
            <Text style={{ fontSize: 20 }}>🔬</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.primary }}>15 درجة</Text>
          </View>
          <Text style={[styles.quickTitle, { color: theme.text }]}>المشروع البحثي</Text>
          <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>6 مراحل وتقرير 3000+</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={onOpenPractice}
        style={[
          styles.alertCard,
          { backgroundColor: `${theme.accent}16`, borderColor: `${theme.accent}55` },
        ]}
      >
        <View style={styles.spaceBetween}>
          <Text style={[styles.alertTitle, { color: theme.text }]}>
            📝 بنك التدريب على مواصفة 50% MCQ + 50% مقالي
          </Text>
          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accent }}>ابدأ ←</Text>
        </View>
        <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right', lineHeight: 18 }}>
          أسئلة اختيار من متعدد بتصحيح فوري + أسئلة مقالية مع نموذج إجابة وعناصر تصحيح (Rubric) لكل مواد مسارك.
        </Text>
      </Pressable>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.spaceBetween}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>موادك الـ 4 المضافة للمجموع</Text>
          <Text style={{ fontSize: 12, color: theme.muted }}>400 درجة</Text>
        </View>
        {activeSubjects.map((s) => {
          const score = getAssessmentTotal(getAssessment(s.id));
          const ok = score >= 60;
          return (
            <Pressable key={s.id} onPress={() => onNavigate('guide')} style={{ gap: 6 }}>
              <View style={styles.spaceBetween}>
                <Text style={{ fontSize: 13, color: theme.text, fontWeight: '600' }}>
                  {s.icon} {s.name}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: ok ? theme.success : theme.warning }}>
                  {score}% {ok ? '✓' : ''}
                </Text>
              </View>
              <ProgressBar
                percent={score}
                color={ok ? theme.success : theme.warning}
                trackColor={theme.surface}
              />
            </Pressable>
          );
        })}
        <View style={[styles.extraRow, { borderColor: theme.border }]}>
          {EXTRA_SUBJECTS.map((ex) => (
            <View key={ex.id} style={[styles.extraChip, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ fontSize: 12, color: theme.muted }}>
                {ex.name} • {ex.note}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.spaceBetween}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>أقرب مهام المذاكرة</Text>
          <Pressable onPress={() => onNavigate('study')}>
            <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '700' }}>عرض الكل</Text>
          </Pressable>
        </View>
        {state.tasks.slice(0, 3).map((t) => {
          const s = getSubject(t.subjectId);
          return (
            <Pressable
              key={t.id}
              onPress={() => toggleTask(t.id)}
              style={[styles.taskRow, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={{ fontSize: 16 }}>{t.done ? '✅' : '⬜'}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={{
                    fontSize: 13,
                    color: t.done ? theme.muted : theme.text,
                    textDecorationLine: t.done ? 'line-through' : 'none',
                    textAlign: 'right',
                  }}
                >
                  {t.title}
                </Text>
                <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
                  {t.day} • {s.icon} {s.short} • {t.mins} د
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 12 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  pill: { alignSelf: 'flex-end', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  h1: { fontSize: 16, fontWeight: '800', textAlign: 'right' },
  meta: { fontSize: 12, textAlign: 'right' },
  countBox: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' },
  countNum: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  kpiRow: { flexDirection: 'row', gap: 8, paddingTop: 10, borderTopWidth: 1 },
  kpi: { flex: 1, borderRadius: 12, paddingVertical: 8, alignItems: 'center' },
  kpiVal: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  kpiLabel: { fontSize: 12, marginTop: 2 },
  alertCard: { borderRadius: 16, borderWidth: 1, padding: 12, gap: 6 },
  alertTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 12, gap: 6 },
  quickTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  spaceBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  extraRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 8, borderTopWidth: 1 },
  extraChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1 },
});
