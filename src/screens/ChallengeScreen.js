import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHabits } from '../context/HabitsContext';

const PURPLE = '#7C3AED';
const GREEN = '#059669';
const PRESET_DAYS = [3, 7, 14, 30];

export default function ChallengeScreen() {
  const {
    habits, challenge, startChallenge, dismissChallenge,
    getChallengeProgress, devSimulateDays, devClearData,
  } = useHabits();

  const [devOpen, setDevOpen] = useState(false);
  const [customDays, setCustomDays] = useState('');
  const [selectedDays, setSelectedDays] = useState(3);

  const progress = getChallengeProgress();

  const activeDays = customDays ? parseInt(customDays, 10) || 3 : selectedDays;

  function handleStart() {
    if (activeDays < 1 || activeDays > 365) return;
    startChallenge(activeDays);
  }

  if (!challenge) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>Challenge</Text>
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.bigEmoji}>🏆</Text>
            <Text style={styles.cardTitle}>Start a challenge</Text>
            <Text style={styles.cardDesc}>
              Complete every one of your habits for N days in a row.
              Build real momentum and prove you can commit.
            </Text>

            {/* Duration — segmented control */}
            <Text style={styles.sectionLabel}>Choose duration</Text>
            <View style={styles.segmentedControl}>
              {PRESET_DAYS.map((d, i) => {
                const active = selectedDays === d && !customDays;
                return (
                  <TouchableOpacity
                    key={d}
                    style={[
                      styles.segment,
                      active && { backgroundColor: PURPLE },
                      i < PRESET_DAYS.length - 1 && styles.segmentBorder,
                    ]}
                    onPress={() => { setSelectedDays(d); setCustomDays(''); }}
                  >
                    <Text style={[styles.segmentText, { color: active ? '#fff' : '#374151' }]}>
                      {d} days
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Custom days input */}
            <View style={styles.customRow}>
              <Text style={styles.customLabel}>Custom:</Text>
              <TextInput
                style={[styles.customInput, customDays && { borderColor: PURPLE }]}
                placeholder="e.g. 21"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                value={customDays}
                onChangeText={v => { setCustomDays(v); }}
                maxLength={3}
              />
              <Text style={styles.customLabel}>days</Text>
            </View>

            <View style={styles.rulesList}>
              {[
                { icon: 'checkmark-circle-outline', text: 'All habits must be done each day' },
                { icon: 'calendar-outline', text: `${activeDays} consecutive days` },
                { icon: 'trophy-outline', text: 'Reward unlocked on completion' },
              ].map((r, i) => (
                <View key={i} style={styles.ruleRow}>
                  <Ionicons name={r.icon} size={18} color={PURPLE} />
                  <Text style={styles.ruleText}>{r.text}</Text>
                </View>
              ))}
            </View>

            {habits.length === 0
              ? <Text style={styles.noHabits}>Add some habits on the Today tab first.</Text>
              : (
                <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
                  <Text style={styles.startBtnText}>
                    Start {activeDays}-Day Challenge
                  </Text>
                </TouchableOpacity>
              )
            }
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const { daysCompleted, isComplete, days } = progress;
  const circleCount = Math.min(days, 10);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Challenge</Text>
        <View style={styles.headerRow}>
          <Text style={styles.subtitle}>{isComplete ? 'Completed 🎉' : 'In progress'}</Text>
          <TouchableOpacity
            style={styles.devToggle}
            onPress={() => setDevOpen(o => !o)}
          >
            <Text style={styles.devToggleText}>🧪 Dev</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {devOpen && (
          <View style={styles.devCard}>
            <Text style={styles.devTitle}>🧪 Developer Tools</Text>
            <Text style={styles.devNote}>
              Mark all habits done for the past N days and shift the challenge start date to match.
            </Text>
            <View style={styles.devBtns}>
              {[1, 2, 3, Math.min(days, 7)].filter((v, i, a) => a.indexOf(v) === i).map(n => (
                <TouchableOpacity key={n} style={styles.devBtn} onPress={() => devSimulateDays(n)}>
                  <Text style={styles.devBtnText}>Sim {n}d</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={[styles.devBtn, styles.devBtnDanger]} onPress={devClearData}>
                <Text style={styles.devBtnText}>Clear</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.bigEmoji}>{isComplete ? '🏆' : '⚡'}</Text>
          <Text style={styles.cardTitle}>
            {isComplete ? 'You did it!' : `${days}-Day Challenge`}
          </Text>

          <View style={styles.daysRow}>
            {Array.from({ length: circleCount }).map((_, i) => {
              const actualDay = Math.floor(i * days / circleCount);
              const done = actualDay < daysCompleted;
              const active = actualDay === daysCompleted && !isComplete;
              return (
                <View
                  key={i}
                  style={[
                    styles.dayCircle,
                    done && { backgroundColor: GREEN, borderColor: GREEN },
                    active && { backgroundColor: PURPLE, borderColor: PURPLE },
                  ]}
                >
                  {done
                    ? <Text style={styles.dayCheckmark}>✓</Text>
                    : (
                      <Text style={[
                        styles.dayNum,
                        { fontSize: circleCount > 7 ? 11 : 18 },
                        (done || active) && { color: '#fff' },
                      ]}>
                        {actualDay + 1}
                      </Text>
                    )
                  }
                </View>
              );
            })}
          </View>

          <Text style={styles.progressText}>
            {isComplete
              ? `You completed all ${days} days. Incredible consistency!`
              : daysCompleted === 0
              ? 'Complete all your habits today to start your streak.'
              : `${daysCompleted} of ${days} days done — keep going!`}
          </Text>

          {isComplete && (
            <TouchableOpacity style={styles.newChallengeBtn} onPress={dismissChallenge}>
              <Text style={styles.newChallengeBtnText}>Start a new challenge</Text>
            </TouchableOpacity>
          )}
        </View>

        {!isComplete && habits.length > 0 && (
          <View style={styles.habitsCard}>
            <Text style={styles.habitsCardTitle}>Habits to complete each day</Text>
            {habits.map(h => (
              <View key={h.id} style={styles.habitRow}>
                <Text style={styles.habitEmoji}>{h.emoji}</Text>
                <Text style={styles.habitName}>{h.name}</Text>
                {h.type === 'volume' && (
                  <Text style={[styles.habitMeta, { color: h.color }]}>{h.targetCount}×</Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PURPLE },
  header: { backgroundColor: PURPLE, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  title: { color: '#fff', fontSize: 24, fontWeight: '700' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  subtitle: { color: '#C4B5FD', fontSize: 13 },
  devToggle: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
  },
  devToggleText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  scroll: { flex: 1, backgroundColor: '#F5F3FF' },
  content: { padding: 16, paddingBottom: 40, backgroundColor: '#F5F3FF' },

  devCard: {
    backgroundColor: '#1F2937', borderRadius: 16, padding: 16, marginBottom: 16,
  },
  devTitle: { color: '#F9FAFB', fontSize: 14, fontWeight: '700', marginBottom: 6 },
  devNote: { color: '#9CA3AF', fontSize: 12, lineHeight: 17, marginBottom: 12 },
  devBtns: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  devBtn: { backgroundColor: PURPLE, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 },
  devBtnDanger: { backgroundColor: '#DC2626' },
  devBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24,
    alignItems: 'center', marginBottom: 16,
    elevation: 4, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.09, shadowRadius: 8,
  },
  bigEmoji: { fontSize: 56, marginBottom: 10 },
  cardTitle: { fontSize: 22, fontWeight: '800', color: '#1F2937', marginBottom: 8 },
  cardDesc: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 20, marginBottom: 20 },

  sectionLabel: {
    fontSize: 13, fontWeight: '700', color: '#374151',
    alignSelf: 'stretch', marginBottom: 10,
  },

  /* Segmented control */
  segmentedControl: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    backgroundColor: '#F9FAFB',
    marginBottom: 14,
  },
  segment: {
    flex: 1, paddingVertical: 13, alignItems: 'center',
  },
  segmentBorder: {
    borderRightWidth: 1.5, borderRightColor: '#E5E7EB',
  },
  segmentText: { fontWeight: '700', fontSize: 13 },

  customRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, alignSelf: 'stretch', marginBottom: 20,
  },
  customLabel: { fontSize: 14, color: '#374151', fontWeight: '600' },
  customInput: {
    flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    fontSize: 16, fontWeight: '700', color: '#111827',
    backgroundColor: '#fff', textAlign: 'center',
  },

  rulesList: { alignSelf: 'stretch', marginBottom: 24, gap: 10 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ruleText: { fontSize: 14, color: '#374151' },

  noHabits: { color: '#9CA3AF', fontSize: 14 },
  startBtn: {
    backgroundColor: PURPLE, borderRadius: 14,
    paddingVertical: 14, alignSelf: 'stretch', alignItems: 'center',
  },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },

  daysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16, justifyContent: 'center' },
  dayCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#F3F4F6', borderWidth: 2, borderColor: '#E5E7EB',
    alignItems: 'center', justifyContent: 'center',
  },
  dayCheckmark: { color: '#fff', fontSize: 20, fontWeight: '900' },
  dayNum: { fontWeight: '800', color: '#9CA3AF' },

  progressText: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 20, marginTop: 4 },
  newChallengeBtn: {
    marginTop: 20, borderWidth: 2, borderColor: PURPLE,
    borderRadius: 14, paddingVertical: 12, paddingHorizontal: 32,
  },
  newChallengeBtnText: { color: PURPLE, fontWeight: '700', fontSize: 15 },

  habitsCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4,
  },
  habitsCardTitle: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 12 },
  habitRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  habitEmoji: { fontSize: 18, marginRight: 10 },
  habitName: { flex: 1, fontSize: 14, color: '#374151' },
  habitMeta: { fontSize: 13, fontWeight: '700' },
});
