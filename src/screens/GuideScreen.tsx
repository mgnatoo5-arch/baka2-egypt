import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  ASSESSMENT_WEIGHTS,
  TRACKS,
  getAssessmentTotal,
} from '../data/baccalaureate';
import { useApp } from '../store/AppContext';
import { ThemePalette } from '../theme/colors';
import { ProgressBar } from '../components/ProgressBar';

type GuideTab = 'assessments' | 'score' | 'rules';

export const GuideScreen: React.FC<{ theme: ThemePalette }> = ({ theme }) => {
  const { state, activeSubjects, getAssessment, setAssessmentValue, getSubject, setScoreSim } = useApp();
  const [subTab, setSubTab] = useState<GuideTab>('assessments');
  const [selectedSubjectId, setSelectedSubjectId] = useState(activeSubjects[0].id);

  const activeSubId = activeSubjects.some((s) => s.id === selectedSubjectId)
    ? selectedSubjectId
    : activeSubjects[0].id;
  const subScores = getAssessment(activeSubId);
  const subTotal = getAssessmentTotal(subScores);
  const subOk = subTotal >= 60;
  const track = TRACKS[state.trackId];

  const simTotal =
    state.scoreSim.arabic +
    state.scoreSim.lang1 +
    state.scoreSim.history +
    state.scoreSim.elective;

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>دليل وحاسبات البكالوريا المصرية</Text>
        <View style={styles.tabsRow}>
          {[
            { id: 'assessments', label: 'شرط الـ 60%' },
            { id: 'score', label: 'حاسبة الـ 400' },
            { id: 'rules', label: 'قوانين النظام' },
          ].map((t) => {
            const active = subTab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setSubTab(t.id as GuideTab)}
                style={[
                  styles.tabBtn,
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

      {subTab === 'assessments' && (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            حاسبة شرط الـ 60% لدخول امتحان الفرصة الأولى
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {activeSubjects.map((s) => {
              const sc = getAssessmentTotal(getAssessment(s.id));
              const active = activeSubId === s.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setSelectedSubjectId(s.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : theme.surface,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: active ? theme.primaryText : theme.text }}>
                    {s.short} ({sc}%)
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.summaryBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text }}>
                {getSubject(activeSubId).icon} {getSubject(activeSubId).name}
              </Text>
              <Text style={{ fontSize: 15, fontWeight: '800', color: subOk ? theme.success : theme.warning }}>
                {subTotal} / 100
              </Text>
            </View>
            <ProgressBar
              percent={subTotal}
              color={subOk ? theme.success : theme.warning}
              trackColor={theme.border}
            />
            <Text style={{ fontSize: 12, color: subOk ? theme.success : theme.warning, textAlign: 'right', fontWeight: '600' }}>
              {subOk
                ? '✓ حققت شرط الـ 60% ومؤهل لدخول امتحان مايو المجاني!'
                : `لسه ناقصك ${60 - subTotal} درجة للوصول لشرط الـ 60%.`}
            </Text>
          </View>

          {ASSESSMENT_WEIGHTS.map((w) => (
            <View key={w.key} style={styles.rowBetween}>
              <Text style={{ fontSize: 13, color: theme.text, flex: 1, textAlign: 'right' }}>{w.label}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable
                  onPress={() => setAssessmentValue(activeSubId, w.key, Math.max(0, subScores[w.key] - 1))}
                  style={[styles.stepBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
                >
                  <Text style={{ color: theme.text, fontWeight: '700' }}>−</Text>
                </Pressable>
                <Text style={{ minWidth: 52, textAlign: 'center', fontWeight: '700', fontSize: 13, color: theme.text }}>
                  {subScores[w.key]} / {w.max}
                </Text>
                <Pressable
                  onPress={() => setAssessmentValue(activeSubId, w.key, Math.min(w.max, subScores[w.key] + 1))}
                  style={[styles.stepBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
                >
                  <Text style={{ color: theme.text, fontWeight: '700' }}>+</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}

      {subTab === 'score' && (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>محاكي مجموع الصف الثاني (من 400 درجة)</Text>
          <View style={[styles.summaryBox, { backgroundColor: theme.surface, borderColor: theme.border, alignItems: 'center' }]}>
            <Text style={{ fontSize: 28, fontWeight: '800', color: theme.primary }}>{simTotal} / 400</Text>
            <Text style={{ fontSize: 12, color: theme.muted }}>
              النسبة التقريبية: {Math.round((simTotal / 400) * 1000) / 10}%
            </Text>
          </View>
          {[
            { key: 'arabic' as const, label: 'اللغة العربية' },
            { key: 'lang1' as const, label: 'اللغة الأجنبية الأولى' },
            { key: 'history' as const, label: 'التاريخ المصري' },
            { key: 'elective' as const, label: activeSubjects[3].name },
          ].map((item) => (
            <View key={item.key} style={styles.rowBetween}>
              <Text style={{ fontSize: 13, color: theme.text, flex: 1, textAlign: 'right' }}>{item.label}</Text>
              <TextInput
                keyboardType="numeric"
                value={String(state.scoreSim[item.key])}
                onChangeText={(v) => setScoreSim(item.key, Math.max(0, Math.min(100, Number(v) || 0)))}
                style={[styles.numInput, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
              />
            </View>
          ))}
        </View>
      )}

      {subTab === 'rules' && (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.summaryBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.primary, textAlign: 'right' }}>
              مسارك الحالي: {track.name}
            </Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>• مواد تالتة: {track.grade3Subjects}</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>• الكليات: {track.colleges}</Text>
            <Text style={{ fontSize: 12, color: theme.warning, textAlign: 'right', fontWeight: '600' }}>• {track.importantNote}</Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, textAlign: 'right' }}>
              🎯 فرص الامتحان والرسوم
            </Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>• الفرصة الأولى: مايو (إجبارية ومجانية)</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>• الفرصة الثانية: يوليو (اختيارية — 200 جنيه للمادة)</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>• تُحتسب أعلى درجة بين المحاولات (حتى 4 أعوام)</Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, textAlign: 'right' }}>
              📝 شكل الورقة الامتحانية (2026/2027)
            </Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
              50% اختيار من متعدد (MCQ) + 50% أسئلة مقالية تحليلية.
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '800', textAlign: 'right' },
  sectionTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  tabsRow: { flexDirection: 'row', gap: 6 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  summaryBox: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 6 },
  stepBtn: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  numInput: { width: 72, borderWidth: 1, borderRadius: 10, paddingVertical: 6, textAlign: 'center', fontWeight: '700', fontSize: 14 },
});
