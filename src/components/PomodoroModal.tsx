import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemePalette } from '../theme/colors';

interface PomodoroModalProps {
  visible: boolean;
  sessionsDone: number;
  theme: ThemePalette;
  onClose: () => void;
  onCompleteSession: () => void;
}

const MODES = [
  { label: 'مذاكرة 25 د', seconds: 25 * 60 },
  { label: 'عميق 50 د', seconds: 50 * 60 },
  { label: 'راحة 5 د', seconds: 5 * 60 },
];

export const PomodoroModal: React.FC<PomodoroModalProps> = ({
  visible,
  sessionsDone,
  theme,
  onClose,
  onCompleteSession,
}) => {
  const [totalSec, setTotalSec] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (totalSec >= 25 * 60) onCompleteSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, totalSec, onCompleteSession]);

  const mins = Math.floor(remaining / 60).toString().padStart(2, '0');
  const secs = (remaining % 60).toString().padStart(2, '0');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.text }]}>مؤقت التركيز (بومودورو)</Text>
              <Text style={[styles.sub, { color: theme.muted }]}>ذاكر بتركيز تام وابعد عن المشتتات</Text>
            </View>
            <Pressable onPress={onClose} style={[styles.closeBtn, { borderColor: theme.border }]}>
              <Text style={{ color: theme.text, fontSize: 16 }}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.modeRow}>
            {MODES.map((m) => {
              const active = totalSec === m.seconds;
              return (
                <Pressable
                  key={m.label}
                  onPress={() => {
                    setRunning(false);
                    setTotalSec(m.seconds);
                    setRemaining(m.seconds);
                  }}
                  style={[
                    styles.modeBtn,
                    {
                      backgroundColor: active ? theme.primary : theme.surface,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? theme.primaryText : theme.text, fontSize: 12, fontWeight: '600' }}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.timerBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.digits, { color: theme.text }]}>
              {mins}:{secs}
            </Text>
            <Text style={{ color: theme.muted, fontSize: 12 }}>
              {running ? 'جارٍ التركيز…' : remaining === 0 ? 'مبروك! خلصت الجلسة 🎉' : 'جاهز للبدء'}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                if (remaining === 0) setRemaining(totalSec);
                setRunning((r) => !r);
              }}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 14 }}>
                {running ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setRunning(false);
                setRemaining(totalSec);
              }}
              style={[styles.secondaryBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>إعادة ضبط</Text>
            </Pressable>
          </View>

          <Text style={[styles.footer, { color: theme.muted }]}>
            الجلسات المكتملة: {sessionsDone} جلسة
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'right' },
  sub: { fontSize: 12, textAlign: 'right' },
  closeBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  timerBox: { borderWidth: 1, borderRadius: 18, paddingVertical: 26, alignItems: 'center', gap: 6 },
  digits: { fontSize: 44, fontWeight: '800', fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: 10 },
  primaryBtn: { flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  secondaryBtn: { flex: 1, paddingVertical: 12, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
  footer: { textAlign: 'center', fontSize: 12 },
});
