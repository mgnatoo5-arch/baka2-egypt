import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DAYS_AR, StudyTaskType } from '../data/baccalaureate';
import { useApp } from '../store/AppContext';
import { ThemePalette } from '../theme/colors';
import { ProgressBar } from '../components/ProgressBar';
import { PracticeSection } from './PracticeSection';

export const StudyPlanScreen: React.FC<{
  theme: ThemePalette;
  initialSection?: 'plan' | 'practice';
}> = ({ theme, initialSection = 'plan' }) => {
  const { state, activeSubjects, getSubject, toggleTask, addTask, deleteTask } = useApp();
  const [section, setSection] = useState<'plan' | 'practice'>(initialSection);
  const [selectedDay, setSelectedDay] = useState<string>('الكل');
  const [typeFilter, setTypeFilter] = useState<'all' | StudyTaskType>('all');
  const [title, setTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(activeSubjects[0].id);
  const [newDay, setNewDay] = useState<string>('السبت');
  const [newType, setNewType] = useState<StudyTaskType>('mcq');

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const doneCount = state.tasks.filter((t) => t.done).length;
  const pct = state.tasks.length ? Math.round((doneCount / state.tasks.length) * 100) : 0;

  const filtered = state.tasks.filter((t) => {
    const dayOk = selectedDay === 'الكل' || t.day === selectedDay;
    const typeOk = typeFilter === 'all' || t.type === typeFilter;
    return dayOk && typeOk;
  });

  const handleAdd = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    addTask(trimmed, newSubjectId, newDay, newType);
    setTitle('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={[styles.switcherCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {[
          { id: 'plan' as const, label: '📅 خطة الأسبوع' },
          { id: 'practice' as const, label: '📝 تدريب 50% / 50%' },
        ].map((item) => {
          const active = section === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSection(item.id)}
              style={[
                styles.switchBtn,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: active ? theme.primaryText : theme.text }}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {section === 'practice' ? (
        <PracticeSection theme={theme} />
      ) : (
      <>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>خطة مذاكرة الأسبوع</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
              متوازنة لنظام الامتحان الجديد: 50% اختيار من متعدد + 50% مقالي
            </Text>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '800', color: theme.primary }}>{pct}%</Text>
        </View>
        <ProgressBar percent={pct} color={theme.primary} trackColor={theme.surface} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {['الكل', ...DAYS_AR].map((d) => {
            const active = selectedDay === d;
            return (
              <Pressable
                key={d}
                onPress={() => setSelectedDay(d)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ color: active ? theme.primaryText : theme.text, fontSize: 12, fontWeight: '600' }}>
                  {d}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {[
            { id: 'all', label: 'الكل' },
            { id: 'mcq', label: '50% MCQ' },
            { id: 'essay', label: '50% مقالي' },
            { id: 'assessment', label: 'تقييمات الـ60%' },
          ].map((f) => {
            const active = typeFilter === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => setTypeFilter(f.id as 'all' | StudyTaskType)}
                style={[
                  styles.filterChip,
                  {
                    borderColor: active ? theme.primary : theme.border,
                    backgroundColor: active ? `${theme.primary}15` : 'transparent',
                  },
                ]}
              >
                <Text style={{ fontSize: 12, color: active ? theme.primary : theme.muted, fontWeight: '600' }}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>+ أضف مهمة مذاكرة جديدة</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="مثال: حل نموذج استرشادي تاريخ مصري..."
          placeholderTextColor={theme.muted}
          style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {activeSubjects.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setNewSubjectId(s.id)}
              style={[
                styles.filterChip,
                {
                  borderColor: newSubjectId === s.id ? theme.primary : theme.border,
                  backgroundColor: newSubjectId === s.id ? `${theme.primary}15` : theme.surface,
                },
              ]}
            >
              <Text style={{ fontSize: 12, color: theme.text }}>{s.icon} {s.short}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['mcq', 'essay', 'assessment'] as StudyTaskType[]).map((tp) => (
            <Pressable
              key={tp}
              onPress={() => setNewType(tp)}
              style={[
                styles.typeBtn,
                {
                  borderColor: newType === tp ? theme.primary : theme.border,
                  backgroundColor: newType === tp ? theme.primary : theme.surface,
                },
              ]}
            >
              <Text style={{ fontSize: 12, color: newType === tp ? theme.primaryText : theme.text, fontWeight: '600' }}>
                {tp === 'mcq' ? 'MCQ' : tp === 'essay' ? 'مقالي' : 'تقييم'}
              </Text>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {DAYS_AR.map((d) => (
            <Pressable
              key={d}
              onPress={() => setNewDay(d)}
              style={[
                styles.filterChip,
                {
                  borderColor: newDay === d ? theme.primary : theme.border,
                  backgroundColor: newDay === d ? `${theme.primary}15` : theme.surface,
                },
              ]}
            >
              <Text style={{ fontSize: 12, color: theme.text }}>{d}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Pressable onPress={handleAdd} style={[styles.addBtn, { backgroundColor: theme.primary }]}>
          <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 13 }}>إضافة إلى الخطة</Text>
        </Pressable>
      </View>

      <View style={{ gap: 8 }}>
        {filtered.map((t) => {
          const s = getSubject(t.subjectId);
          return (
            <View
              key={t.id}
              style={[styles.taskCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Pressable onPress={() => toggleTask(t.id)} style={{ flex: 1, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <Text style={{ fontSize: 16 }}>{t.done ? '✅' : '⬜'}</Text>
                <View style={{ flex: 1, gap: 4 }}>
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
                    {t.day} • {s.icon} {s.short} • {t.mins} د • {t.type === 'mcq' ? '50% MCQ' : t.type === 'essay' ? '50% مقالي' : 'تقييم 60%'}
                  </Text>
                </View>
              </Pressable>
              <Pressable onPress={() => deleteTask(t.id)} hitSlop={8}>
                <Text style={{ fontSize: 14, color: theme.muted }}>🗑</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  switcherCard: { borderRadius: 16, borderWidth: 1, padding: 6, flexDirection: 'row', gap: 6 },
  switchBtn: { flex: 1, paddingVertical: 9, borderRadius: 11, borderWidth: 1, alignItems: 'center' },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '800', textAlign: 'right' },
  sectionTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  filterChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: 'right' },
  typeBtn: { flex: 1, paddingVertical: 7, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  addBtn: { paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  taskCard: { borderRadius: 14, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
