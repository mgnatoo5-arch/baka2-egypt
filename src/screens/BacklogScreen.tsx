import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PriorityLevel } from '../data/baccalaureate';
import { useApp } from '../store/AppContext';
import { ThemePalette } from '../theme/colors';

export const BacklogScreen: React.FC<{ theme: ThemePalette }> = ({ theme }) => {
  const {
    state,
    activeSubjects,
    getSubject,
    addBacklog,
    toggleBacklog,
    deleteBacklog,
    setBacklogConfig,
    generateBacklogPlan,
    clearBacklogPlan,
  } = useApp();

  const [lesson, setLesson] = useState('');
  const [subjectId, setSubjectId] = useState(activeSubjects[0].id);
  const [hoursStr, setHoursStr] = useState('1.5');
  const [priority, setPriority] = useState<PriorityLevel>('high');

  const pending = state.backlog.filter((b) => !b.done);
  const totalHours = Math.round(pending.reduce((s, b) => s + b.hours, 0) * 10) / 10;

  const handleAdd = () => {
    const trimmed = lesson.trim();
    if (!trimmed) return;
    addBacklog(trimmed, subjectId, Math.max(0.5, Number(hoursStr) || 1.5), priority);
    setLesson('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>مخطط لمّ التراكمات الذكي 🔥</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
              سجّل الدروس اللي فاتتك والتطبيق هيوزعهالك تلقائيًا على الأيام بدون ضغط.
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: `${theme.danger}1A` }]}>
            <Text style={{ color: theme.danger, fontSize: 15, fontWeight: '800' }}>{pending.length}</Text>
            <Text style={{ color: theme.danger, fontSize: 12 }}>متراكم</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>في كام يوم؟</Text>
            <TextInput
              keyboardType="numeric"
              value={String(state.backlogDays)}
              onChangeText={(v) => setBacklogConfig(Math.max(1, Number(v) || 1), state.backlogHoursPerDay)}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>ساعات يوميًا؟</Text>
            <TextInput
              keyboardType="decimal-pad"
              value={String(state.backlogHoursPerDay)}
              onChangeText={(v) => setBacklogConfig(state.backlogDays, Math.max(0.5, Number(v) || 0.5))}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
          </View>
        </View>

        <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
          إجمالي التراكمات المتبقية: {totalHours} ساعة
        </Text>

        <Pressable onPress={generateBacklogPlan} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
          <Text style={{ color: theme.primaryText, fontSize: 13, fontWeight: '700' }}>
            ⚡ وزّعلي خطة لمّ التراكمات تلقائيًا
          </Text>
        </Pressable>
      </View>

      {state.backlogPlan.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.primary }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>جدول الإنقاذ المقترح</Text>
            <Pressable onPress={clearBacklogPlan}>
              <Text style={{ fontSize: 12, color: theme.muted }}>مسح</Text>
            </Pressable>
          </View>
          {state.backlogPlan.map((day) => (
            <View
              key={day.dayNumber}
              style={[styles.planDay, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text }}>{day.label}</Text>
                <Text style={{ fontSize: 12, color: theme.muted }}>{day.usedHours} ساعة</Text>
              </View>
              {day.items.map((it) => {
                const s = getSubject(it.subjectId);
                const orig = state.backlog.find((b) => b.id === it.id);
                const done = orig?.done ?? false;
                return (
                  <Pressable key={it.id} onPress={() => toggleBacklog(it.id)} style={styles.planItem}>
                    <Text style={{ fontSize: 14 }}>{done ? '✅' : '⬜'}</Text>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 12,
                        color: done ? theme.muted : theme.text,
                        textDecorationLine: done ? 'line-through' : 'none',
                        textAlign: 'right',
                      }}
                    >
                      {s.icon} {it.lesson}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.muted }}>{it.hours} س</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      )}

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>+ أضف درس متراكم</Text>
        <TextInput
          value={lesson}
          onChangeText={setLesson}
          placeholder="اسم الدرس أو الفصل اللي فاتك..."
          placeholderTextColor={theme.muted}
          style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {activeSubjects.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setSubjectId(s.id)}
              style={[
                styles.chip,
                {
                  borderColor: subjectId === s.id ? theme.primary : theme.border,
                  backgroundColor: subjectId === s.id ? `${theme.primary}18` : theme.surface,
                },
              ]}
            >
              <Text style={{ fontSize: 12, color: theme.text }}>{s.icon} {s.short}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            keyboardType="decimal-pad"
            value={hoursStr}
            onChangeText={setHoursStr}
            placeholder="الساعات"
            placeholderTextColor={theme.muted}
            style={[styles.input, { flex: 1, backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
          />
          {(['high', 'medium', 'low'] as PriorityLevel[]).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.prioBtn,
                {
                  borderColor: priority === p ? theme.primary : theme.border,
                  backgroundColor: priority === p ? theme.primary : theme.surface,
                },
              ]}
            >
              <Text style={{ fontSize: 12, color: priority === p ? theme.primaryText : theme.text }}>
                {p === 'high' ? 'عالية' : p === 'medium' ? 'متوسطة' : 'عادية'}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={handleAdd} style={[styles.secBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>إضافة لقائمة التراكمات</Text>
        </Pressable>
      </View>

      <View style={{ gap: 8 }}>
        {state.backlog.map((b) => {
          const s = getSubject(b.subjectId);
          return (
            <View key={b.id} style={[styles.itemCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Pressable onPress={() => toggleBacklog(b.id)} style={{ flex: 1, flexDirection: 'row', gap: 10 }}>
                <Text style={{ fontSize: 16 }}>{b.done ? '✅' : '⬜'}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: b.done ? theme.muted : theme.text,
                      textDecorationLine: b.done ? 'line-through' : 'none',
                      textAlign: 'right',
                    }}
                  >
                    {b.lesson}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'right' }}>
                    {s.icon} {s.short} • {b.hours} ساعة • {b.priority === 'high' ? 'أولوية عالية' : b.priority === 'medium' ? 'متوسطة' : 'عادية'}
                  </Text>
                </View>
              </Pressable>
              <Pressable onPress={() => deleteBacklog(b.id)} hitSlop={8}>
                <Text style={{ fontSize: 14, color: theme.muted }}>🗑</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '800', textAlign: 'right' },
  sectionTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13, textAlign: 'right' },
  primaryBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  secBtn: { paddingVertical: 11, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  planDay: { borderRadius: 12, borderWidth: 1, padding: 10, gap: 8 },
  planItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  prioBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, justifyContent: 'center' },
  itemCard: { borderRadius: 14, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
