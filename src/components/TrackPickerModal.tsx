import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TRACKS, TrackId } from '../data/baccalaureate';
import { ThemePalette } from '../theme/colors';

interface TrackPickerModalProps {
  visible: boolean;
  currentTrack: TrackId;
  currentElective: string;
  theme: ThemePalette;
  onClose: () => void;
  onSave: (trackId: TrackId, electiveId: string) => void;
}

export const TrackPickerModal: React.FC<TrackPickerModalProps> = ({
  visible,
  currentTrack,
  currentElective,
  theme,
  onClose,
  onSave,
}) => {
  const [draftTrack, setDraftTrack] = useState<TrackId>(currentTrack);
  const [draftElec, setDraftElec] = useState<string>(currentElective);

  useEffect(() => {
    if (visible) {
      setDraftTrack(currentTrack);
      setDraftElec(currentElective);
    }
  }, [visible, currentTrack, currentElective]);

  const selected = TRACKS[draftTrack];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.text }]}>اختار مسارك في تانية بكالوريا</Text>
              <Text style={[styles.sub, { color: theme.muted }]}>
                التطبيق هيخصص المواد وخطة المذاكرة وحاسبة الـ 60% حسب مسارك الرسمي.
              </Text>
            </View>
            <Pressable onPress={onClose} style={[styles.closeBtn, { borderColor: theme.border }]}>
              <Text style={{ color: theme.text, fontSize: 16 }}>✕</Text>
            </Pressable>
          </View>

          <ScrollView style={{ maxHeight: 390 }} showsVerticalScrollIndicator={false}>
            <View style={{ gap: 8 }}>
              {(Object.values(TRACKS)).map((t) => {
                const active = draftTrack === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => {
                      setDraftTrack(t.id);
                      setDraftElec(t.electives[0].id);
                    }}
                    style={[
                      styles.trackCard,
                      {
                        backgroundColor: active ? `${theme.primary}18` : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.trackTitle, { color: theme.text }]}>
                      {t.icon} مسار {t.name}
                    </Text>
                    <Text style={[styles.trackMeta, { color: theme.muted }]}>{t.colleges}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.divider, { borderColor: theme.border }]}>
              <Text style={[styles.elecLabel, { color: theme.text }]}>
                اختار مادة التخصص في تانية بكالوريا (واحدة فقط):
              </Text>
              <View style={styles.elecRow}>
                {selected.electives.map((e) => {
                  const active = draftElec === e.id;
                  return (
                    <Pressable
                      key={e.id}
                      onPress={() => setDraftElec(e.id)}
                      style={[
                        styles.elecBtn,
                        {
                          backgroundColor: active ? theme.primary : theme.surface,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? theme.primaryText : theme.text,
                          fontSize: 12,
                          fontWeight: '700',
                          textAlign: 'center',
                        }}
                      >
                        {e.icon} {e.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[styles.note, { color: theme.muted }]}>{selected.importantNote}</Text>
            </View>
          </ScrollView>

          <Pressable
            onPress={() => {
              onSave(draftTrack, draftElec);
              onClose();
            }}
            style={[styles.saveBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 14 }}>
              حفظ وتحديث خطتي
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'right' },
  sub: { fontSize: 12, marginTop: 4, textAlign: 'right' },
  closeBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  trackCard: { padding: 12, borderRadius: 14, borderWidth: 1, gap: 4 },
  trackTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right' },
  trackMeta: { fontSize: 12, textAlign: 'right' },
  divider: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  elecLabel: { fontSize: 12, fontWeight: '700', textAlign: 'right' },
  elecRow: { flexDirection: 'row', gap: 8 },
  elecBtn: { flex: 1, paddingVertical: 10, paddingHorizontal: 8, borderRadius: 12, borderWidth: 1 },
  note: { fontSize: 12, textAlign: 'right', lineHeight: 18 },
  saveBtn: { paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
});
