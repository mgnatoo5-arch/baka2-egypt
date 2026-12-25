import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ESSAY_QUESTIONS, MCQ_QUESTIONS } from '../data/questionBank';
import { useApp } from '../store/AppContext';
import { ThemePalette } from '../theme/colors';
import { ProgressBar } from '../components/ProgressBar';

type PracticeMode = 'mixed' | 'mcq' | 'essay';

export const PracticeSection: React.FC<{ theme: ThemePalette }> = ({ theme }) => {
  const { activeSubjects, getSubject } = useApp();
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [mode, setMode] = useState<PracticeMode>('mixed');

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [essayDrafts, setEssayDrafts] = useState<Record<string, string>>({});
  const [revealedEssays, setRevealedEssays] = useState<Record<string, boolean>>({});
  const [essayScores, setEssayScores] = useState<Record<string, number>>({});

  const allowedIds = new Set(activeSubjects.map((s) => s.id));
  const mcqs = MCQ_QUESTIONS.filter(
    (q) => allowedIds.has(q.subjectId) && (subjectFilter === 'all' || q.subjectId === subjectFilter)
  );
  const essays = ESSAY_QUESTIONS.filter(
    (q) => allowedIds.has(q.subjectId) && (subjectFilter === 'all' || q.subjectId === subjectFilter)
  );

  const mcqAnswered = mcqs.filter((q) => mcqAnswers[q.id] !== undefined).length;
  const mcqCorrect = mcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const essayGraded = essays.filter((q) => essayScores[q.id] !== undefined).length;
  const essayPoints = essays.reduce((s, q) => s + (essayScores[q.id] ?? 0), 0);
  const essayMax = essays.reduce((s, q) => s + q.maxMarks, 0);

  const mcqPct = mcqs.length ? Math.round((mcqCorrect / mcqs.length) * 100) : 0;
  const essayPct = essayMax ? Math.round((essayPoints / essayMax) * 100) : 0;
  const totalPct = Math.round((mcqPct + essayPct) / 2);

  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>تدريب مواصفة 50% / 50%</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
              نصف الدرجة اختيار من متعدد (MCQ) ونصفها مقالي تحليلي — نماذج تدريبية
            </Text>
          </View>
          <View style={[styles.scorePill, { backgroundColor: `${theme.primary}18` }]}>
            <Text style={{ color: theme.primary, fontSize: 14, fontWeight: '800' }}>{totalPct}%</Text>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={[styles.kpi, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 12, color: theme.muted }}>50% MCQ</Text>
            <Text style={{ fontSize: 14, fontWeight: '800', color: theme.primary }}>
              {mcqCorrect} / {mcqs.length}
            </Text>
            <ProgressBar percent={mcqPct} color={theme.primary} trackColor={theme.border} height={6} />
          </View>
          <View style={[styles.kpi, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 12, color: theme.muted }}>50% مقالي</Text>
            <Text style={{ fontSize: 14, fontWeight: '800', color: theme.accent }}>
              {essayPoints} / {essayMax}
            </Text>
            <ProgressBar percent={essayPct} color={theme.accent} trackColor={theme.border} height={6} />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          <Pressable
            onPress={() => setSubjectFilter('all')}
            style={[
              styles.chip,
              {
                backgroundColor: subjectFilter === 'all' ? theme.primary : theme.surface,
                borderColor: subjectFilter === 'all' ? theme.primary : theme.border,
              },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: subjectFilter === 'all' ? theme.primaryText : theme.text }}>
              كل مواد المسار
            </Text>
          </Pressable>
          {activeSubjects.map((s) => {
            const active = subjectFilter === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSubjectFilter(s.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 12, fontWeight: '600', color: active ? theme.primaryText : theme.text }}>
                  {s.icon} {s.short}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          {[
            { id: 'mixed' as const, label: 'الكل (50/50)' },
            { id: 'mcq' as const, label: `MCQ (${mcqAnswered}/${mcqs.length})` },
            { id: 'essay' as const, label: `مقالي (${essayGraded}/${essays.length})` },
          ].map((t) => {
            const active = mode === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setMode(t.id)}
                style={[
                  styles.modeBtn,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 12, fontWeight: '600', color: active ? theme.primaryText : theme.text }}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {(mode === 'mixed' || mode === 'mcq') && (
        <View style={{ gap: 10 }}>
          <Text style={[styles.groupTitle, { color: theme.text }]}>أولًا: أسئلة الاختيار من متعدد (50%)</Text>
          {mcqs.map((q, idx) => {
            const sub = getSubject(q.subjectId);
            const picked = mcqAnswers[q.id];
            const answered = picked !== undefined;
            return (
              <View key={q.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '700' }}>
                    {sub.icon} {sub.short} • {q.unit}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.muted }}>سؤال {idx + 1}</Text>
                </View>
                <Text style={[styles.prompt, { color: theme.text }]}>{q.prompt}</Text>
                <View style={{ gap: 6 }}>
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRight = q.correctIndex === optIdx;
                    let bg = theme.surface;
                    let border = theme.border;
                    if (answered) {
                      if (isRight) {
                        bg = `${theme.success}1C`;
                        border = theme.success;
                      } else if (isPicked && !isRight) {
                        bg = `${theme.danger}1A`;
                        border = theme.danger;
                      }
                    }
                    return (
                      <Pressable
                        key={optIdx}
                        onPress={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        style={[styles.optionBtn, { backgroundColor: bg, borderColor: border }]}
                      >
                        <Text style={{ fontSize: 12, color: theme.text, textAlign: 'right', lineHeight: 19 }}>
                          {answered && isRight ? '✓ ' : answered && isPicked ? '✗ ' : ''}
                          {opt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {answered && (
                  <View style={[styles.explainBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: picked === q.correctIndex ? theme.success : theme.danger,
                        textAlign: 'right',
                      }}
                    >
                      {picked === q.correctIndex ? 'إجابة صحيحة! أحسنت 👏' : 'راجع الفكرة من الشرح:'}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right', lineHeight: 18 }}>
                      {q.explanation}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {(mode === 'mixed' || mode === 'essay') && (
        <View style={{ gap: 10 }}>
          <Text style={[styles.groupTitle, { color: theme.text }]}>ثانيًا: الأسئلة المقالية التحليلية (50%)</Text>
          {essays.map((q, idx) => {
            const sub = getSubject(q.subjectId);
            const revealed = !!revealedEssays[q.id];
            const score = essayScores[q.id];
            return (
              <View key={q.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 12, color: theme.accent, fontWeight: '700' }}>
                    {sub.icon} {sub.short} • {q.unit}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.muted }}>مقالي {idx + 1} ({q.maxMarks} د)</Text>
                </View>
                <Text style={[styles.prompt, { color: theme.text }]}>{q.prompt}</Text>
                <TextInput
                  multiline
                  value={essayDrafts[q.id] ?? ''}
                  onChangeText={(txt) => setEssayDrafts((prev) => ({ ...prev, [q.id]: txt }))}
                  placeholder="اكتب إجابتك هنا بأسلوبك قبل ما تظهر الإجابة النموذجية..."
                  placeholderTextColor={theme.muted}
                  style={[styles.textarea, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
                />
                <Pressable
                  onPress={() => setRevealedEssays((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  style={[styles.revealBtn, { backgroundColor: theme.accent }]}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>
                    {revealed ? 'إخفاء نموذج الإجابة والتصحيح' : 'اعرض الإجابة النموذجية وقيّم نفسك'}
                  </Text>
                </Pressable>

                {revealed && (
                  <View style={[styles.explainBox, { backgroundColor: theme.surface, borderColor: theme.border, gap: 6 }]}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text, textAlign: 'right' }}>
                      نموذج الإجابة الاسترشادي:
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right', lineHeight: 19 }}>
                      {q.modelAnswer}
                    </Text>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text, textAlign: 'right', marginTop: 4 }}>
                      عناصر التصحيح (Rubric):
                    </Text>
                    {q.rubric.map((r) => (
                      <Text key={r} style={{ fontSize: 12, color: theme.muted, textAlign: 'right', lineHeight: 18 }}>
                        • {r}
                      </Text>
                    ))}
                    <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text, textAlign: 'right', marginTop: 4 }}>
                      قيّم إجابتك من {q.maxMarks}:
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                      {Array.from({ length: q.maxMarks + 1 }, (_, n) => n).map((val) => {
                        const active = score === val;
                        return (
                          <Pressable
                            key={val}
                            onPress={() => setEssayScores((prev) => ({ ...prev, [q.id]: val }))}
                            style={[
                              styles.gradeBtn,
                              {
                                backgroundColor: active ? theme.accent : theme.card,
                                borderColor: active ? theme.accent : theme.border,
                              },
                            ]}
                          >
                            <Text style={{ fontSize: 12, fontWeight: '700', color: active ? '#fff' : theme.text }}>
                              {val}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '800', textAlign: 'right' },
  scorePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpi: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 10, gap: 6, alignItems: 'center' },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  groupTitle: { fontSize: 13, fontWeight: '800', textAlign: 'right', paddingHorizontal: 4 },
  prompt: { fontSize: 13, fontWeight: '600', textAlign: 'right', lineHeight: 21 },
  optionBtn: { borderWidth: 1, borderRadius: 12, padding: 10 },
  explainBox: { borderWidth: 1, borderRadius: 12, padding: 10, gap: 4 },
  textarea: { borderWidth: 1, borderRadius: 12, padding: 10, minHeight: 84, fontSize: 13, textAlign: 'right', textAlignVertical: 'top' },
  revealBtn: { paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  gradeBtn: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
