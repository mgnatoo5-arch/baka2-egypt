import React, { useState } from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/store/AppContext';
import { TRACKS } from './src/data/baccalaureate';
import { darkPalette, lightPalette } from './src/theme/colors';
import { HomeScreen, TabKey } from './src/screens/HomeScreen';
import { StudyPlanScreen } from './src/screens/StudyPlanScreen';
import { BacklogScreen } from './src/screens/BacklogScreen';
import { ResearchScreen } from './src/screens/ResearchScreen';
import { GuideScreen } from './src/screens/GuideScreen';
import { TrackPickerModal } from './src/components/TrackPickerModal';
import { PomodoroModal } from './src/components/PomodoroModal';

if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
}

const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: 'home', icon: '🏠', label: 'الرئيسية' },
  { key: 'study', icon: '📅', label: 'المذاكرة' },
  { key: 'backlog', icon: '🔥', label: 'التراكمات' },
  { key: 'research', icon: '🔬', label: 'البحث' },
  { key: 'guide', icon: '📘', label: 'الدليل' },
];

const MainShell: React.FC = () => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkPalette : lightPalette;
  const { state, loaded, activeSubjects, setTrack, incrementPomoSessions } = useApp();

  const [tab, setTab] = useState<TabKey>('home');
  const [studySection, setStudySection] = useState<'plan' | 'practice'>('plan');
  const [trackOpen, setTrackOpen] = useState(false);
  const [pomoOpen, setPomoOpen] = useState(false);

  if (!loaded) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const track = TRACKS[state.trackId];
  const elective = activeSubjects[3];
  const pendingBacklog = state.backlog.filter((b) => !b.done).length;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />

      <View style={[styles.header, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.brandRow}>
          <View style={[styles.logo, { backgroundColor: theme.primary }]}>
            <Text style={{ color: theme.primaryText, fontWeight: '800', fontSize: 13 }}>ب٢</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.brandTitle, { color: theme.text }]} numberOfLines={1}>
              بكا ٢ — البكالوريا المصرية
            </Text>
            <Text style={{ color: theme.muted, fontSize: 12 }} numberOfLines={1}>
              مسار {track.name} • {elective.short}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setPomoOpen(true)}
            style={[styles.headerBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Text style={{ color: theme.text, fontSize: 12, fontWeight: '600' }}>⏱ تركيز</Text>
          </Pressable>
          <Pressable
            onPress={() => setTrackOpen(true)}
            style={[styles.headerBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Text style={{ color: theme.text, fontSize: 12, fontWeight: '600' }}>المسار</Text>
          </Pressable>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <HomeScreen
            theme={theme}
            onNavigate={(nextTab) => {
              if (nextTab === 'study') setStudySection('plan');
              setTab(nextTab);
            }}
            onOpenPractice={() => {
              setStudySection('practice');
              setTab('study');
            }}
          />
        )}
        {tab === 'study' && <StudyPlanScreen theme={theme} initialSection={studySection} />}
        {tab === 'backlog' && <BacklogScreen theme={theme} />}
        {tab === 'research' && <ResearchScreen theme={theme} />}
        {tab === 'guide' && <GuideScreen theme={theme} />}
      </View>

      <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[
                styles.tabItem,
                active && { backgroundColor: `${theme.primary}1A` },
              ]}
            >
              <Text style={{ fontSize: 16 }}>{t.icon}</Text>
              <Text
                style={{
                  fontSize: 12,
                  color: active ? theme.primary : theme.muted,
                  fontWeight: active ? '700' : '500',
                }}
              >
                {t.label}
              </Text>
              {t.key === 'backlog' && pendingBacklog > 0 && (
                <View style={[styles.badgeDot, { backgroundColor: theme.danger }]}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{pendingBacklog}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <TrackPickerModal
        visible={trackOpen}
        currentTrack={state.trackId}
        currentElective={state.electiveId}
        theme={theme}
        onClose={() => setTrackOpen(false)}
        onSave={setTrack}
      />

      <PomodoroModal
        visible={pomoOpen}
        sessionsDone={state.pomoSessions}
        theme={theme}
        onClose={() => setPomoOpen(false)}
        onCompleteSession={incrementPomoSessions}
      />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  brandRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brandTitle: { fontSize: 14, fontWeight: '800', textAlign: 'right' },
  headerActions: { flexDirection: 'row', gap: 6 },
  headerBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingHorizontal: 6, paddingVertical: 6, gap: 4 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: 12, gap: 2, position: 'relative' },
  badgeDot: {
    position: 'absolute',
    top: 2,
    left: 10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
