import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  DEFAULT_TEAM,
  DEFENSE_QUESTIONS,
  REPORT_SECTIONS,
  RESEARCH_PHASES,
  SLIDE_GUIDE,
} from '../data/baccalaureate';
import { useApp } from '../store/AppContext';
import { ThemePalette } from '../theme/colors';
import { ProgressBar } from '../components/ProgressBar';

type SubTab = 'phases' | 'report' | 'team' | 'rules';

export const ResearchScreen: React.FC<{ theme: ThemePalette }> = ({ theme }) => {
  const { state, toggleResearchPhase, setResearchQuestion, setWordCount, addAiLog } = useApp();
  const [subTab, setSubTab] = useState<SubTab>('phases');
  const [tool, setTool] = useState('');
  const [purpose, setPurpose] = useState('');
  const [verified, setVerified] = useState('');

  const doneCount = state.researchPhasesDone.length;
  const totalWords = REPORT_SECTIONS.reduce((sum, s) => sum + (state.reportWordCounts[s.id] ?? 0), 0);
  const wordOk = totalWords >= 3000 && totalWords <= 5000;

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>دليل المشروع البحثي • تانية بكالوريا</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
              15 درجة • 6 مراحل (15 نوفمبر 2026 ← 31 مارس 2027)
            </Text>
          </View>
          <View style={[styles.pill, { backgroundColor: `${theme.primary}18` }]}>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '800' }}>{doneCount}/6</Text>
          </View>
        </View>
        <ProgressBar percent={(doneCount / 6) * 100} color={theme.primary} trackColor={theme.surface} />
        <View style={styles.tabsRow}>
          {[
            { id: 'phases', label: '6 مراحل' },
            { id: 'report', label: 'التقرير' },
            { id: 'team', label: 'الفريق' },
            { id: 'rules', label: 'الـ AI' },
          ].map((t) => {
            const active = subTab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setSubTab(t.id as SubTab)}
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

      {subTab === 'phases' && (
        <View style={{ gap: 10 }}>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>سؤال فريقك البحثي الرئيسي</Text>
            <TextInput
              multiline
              value={state.researchQuestion}
              onChangeText={setResearchQuestion}
              style={[styles.input, { minHeight: 60, backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
            <View style={[styles.tipBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.danger, textAlign: 'right' }}>✗ سؤال ضعيف:</Text>
              <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>«هل الذكاء الاصطناعي مفيد؟»</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.success, textAlign: 'right', marginTop: 4 }}>✓ سؤال قوي:</Text>
              <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
                «ما مستوى وعي طلاب مدرستنا بمخاطر الاعتماد على إجابات الذكاء الاصطناعي دون تحقق؟»
              </Text>
            </View>
          </View>

          {RESEARCH_PHASES.map((ph) => {
            const done = state.researchPhasesDone.includes(ph.id);
            return (
              <Pressable
                key={ph.id}
                onPress={() => toggleResearchPhase(ph.id)}
                style={[
                  styles.phaseCard,
                  { backgroundColor: theme.card, borderColor: done ? theme.success : theme.border },
                ]}
              >
                <Text style={{ fontSize: 16 }}>{done ? '✅' : '⬜'}</Text>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: done ? theme.muted : theme.text, textAlign: 'right' }}>
                    المرحلة {ph.id}: {ph.title}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '600', textAlign: 'right' }}>{ph.dates}</Text>
                  <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>التسليم: {ph.deliverable}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {subTab === 'report' && (
        <View style={{ gap: 10 }}>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>عداد كلمات التقرير (3000–5000)</Text>
              <Text style={{ fontSize: 14, fontWeight: '800', color: wordOk ? theme.success : theme.warning }}>
                {totalWords} كلمة
              </Text>
            </View>
            <ProgressBar
              percent={(totalWords / 3500) * 100}
              color={wordOk ? theme.success : theme.warning}
              trackColor={theme.surface}
            />
          </View>
          {REPORT_SECTIONS.map((sec) => (
            <View key={sec.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, flex: 1, textAlign: 'right' }}>
                  {sec.title}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <TextInput
                    keyboardType="numeric"
                    value={String(state.reportWordCounts[sec.id] ?? 0)}
                    onChangeText={(v) => setWordCount(sec.id, Number(v) || 0)}
                    style={[styles.wordInput, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
                  />
                  <Text style={{ fontSize: 12, color: theme.muted }}>/ {sec.targetWords}</Text>
                </View>
              </View>
              <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>{sec.tip}</Text>
            </View>
          ))}
        </View>
      )}

      {subTab === 'team' && (
        <View style={{ gap: 10 }}>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>توزيع أدوار الفريق (4–5 طلاب)</Text>
            {DEFAULT_TEAM.map((m) => (
              <View key={m.id} style={[styles.tipBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, textAlign: 'right' }}>{m.name}</Text>
                <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>{m.role}</Text>
              </View>
            ))}
          </View>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>خريطة شرائح العرض (~15 شريحة)</Text>
            {SLIDE_GUIDE.map((s) => (
              <Text key={s} style={{ fontSize: 12, color: theme.muted, textAlign: 'right', lineHeight: 19 }}>
                • {s}
              </Text>
            ))}
          </View>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>أسئلة المناقشة المتوقعة</Text>
            {DEFENSE_QUESTIONS.map((q, i) => (
              <Text key={q} style={{ fontSize: 12, color: theme.text, textAlign: 'right', lineHeight: 19 }}>
                {i + 1}. {q}
              </Text>
            ))}
          </View>
        </View>
      )}

      {subTab === 'rules' && (
        <View style={{ gap: 10 }}>
          <View style={[styles.card, { backgroundColor: `${theme.success}14`, borderColor: `${theme.success}55` }]}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.success, textAlign: 'right' }}>
              ✓ الاستخدام المسموح للذكاء الاصطناعي
            </Text>
            <Text style={{ fontSize: 12, color: theme.text, textAlign: 'right', lineHeight: 20 }}>
              شرح مفهوم، اقتراح كلمات بحث، تنظيم أفكار، ومراجعة لغة — مع الإفصاح الكامل في الملاحق.
            </Text>
          </View>
          <View style={[styles.card, { backgroundColor: `${theme.danger}14`, borderColor: `${theme.danger}55` }]}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.danger, textAlign: 'right' }}>
              ✗ ممنوعات تضيع درجاتك
            </Text>
            <Text style={{ fontSize: 12, color: theme.text, textAlign: 'right', lineHeight: 20 }}>
              نسخ بحث مولّد بـ AI ونسبه لنفسك، اختلاق مصادر أو أرقام، أو إدخال بيانات شخصية للمشاركين.
            </Text>
          </View>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>سجل الإفصاح عن أدوات AI</Text>
            {state.aiLog.map((entry) => (
              <View key={entry.id} style={[styles.tipBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, textAlign: 'right' }}>{entry.tool}</Text>
                <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>الغرض: {entry.purpose}</Text>
                <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>التحقق: {entry.verified}</Text>
              </View>
            ))}
            <TextInput
              value={tool}
              onChangeText={setTool}
              placeholder="اسم الأداة"
              placeholderTextColor={theme.muted}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={purpose}
              onChangeText={setPurpose}
              placeholder="استخدمتها في إيه؟"
              placeholderTextColor={theme.muted}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={verified}
              onChangeText={setVerified}
              placeholder="إزاي اتأكدت من النتيجة؟"
              placeholderTextColor={theme.muted}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
            <Pressable
              onPress={() => {
                if (!tool.trim() || !purpose.trim()) return;
                addAiLog(tool.trim(), purpose.trim(), verified.trim() || 'تمت المراجعة يدويًا');
                setTool('');
                setPurpose('');
                setVerified('');
              }}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 13 }}>حفظ في السجل</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '800', textAlign: 'right' },
  sectionTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  pill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  tabsRow: { flexDirection: 'row', gap: 6 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  phaseCard: { borderRadius: 14, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13, textAlign: 'right' },
  wordInput: { borderWidth: 1, borderRadius: 8, width: 64, paddingVertical: 4, textAlign: 'center', fontSize: 13, fontWeight: '700' },
  tipBox: { borderWidth: 1, borderRadius: 12, padding: 10, gap: 2 },
  primaryBtn: { paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
});
