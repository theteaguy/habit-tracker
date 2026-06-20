import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabits } from '../context/HabitsContext';

const PURPLE = '#7C3AED';
const GREEN = '#059669';
const BAR_HEIGHT = 110;

export default function StatsScreen() {
  const { habits, logs, getStreak, getWeeklyStats } = useHabits();
  const weekly = getWeeklyStats();

  const totalCompletions = Object.entries(logs).reduce((sum, [, dayLogs]) => {
    return sum + habits.filter(h => (dayLogs[h.id] ?? 0) >= h.targetCount).length;
  }, 0);

  const bestStreak = habits.length > 0
    ? habits.reduce((max, h) => Math.max(max, getStreak(h.id)), 0)
    : 0;

  const SUMMARY = [
    { emoji: '🏅', value: totalCompletions, label: 'Completions' },
    { emoji: '🔥', value: bestStreak, label: 'Best Streak' },
    { emoji: '✅', value: habits.length, label: 'Active Habits' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Stats</Text>
        <Text style={styles.subtitle}>Your consistency</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Summary cards */}
        <View style={styles.summaryRow}>
          {SUMMARY.map(({ emoji, value, label }) => (
            <View key={label} style={styles.summaryCard}>
              <Text style={styles.summaryEmoji}>{emoji}</Text>
              <Text style={styles.summaryNum}>{value}</Text>
              <Text style={styles.summaryLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Weekly bar chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>This Week</Text>
          <Text style={styles.chartSubtitle}>habits completed per day</Text>
          <View style={styles.chart}>
            {weekly.map(day => {
              const fillPx = habits.length > 0
                ? Math.round((day.completed / habits.length) * BAR_HEIGHT)
                : 0;
              const barPx = Math.max(day.completed > 0 ? 6 : 0, fillPx);
              const isComplete = day.completed > 0 && day.completed >= habits.length;

              return (
                <View key={day.date} style={styles.barCol}>
                  {day.completed > 0 && (
                    <Text style={styles.barFraction}>
                      {day.completed}/{day.total}
                    </Text>
                  )}
                  <View style={[styles.barTrack, day.isToday && styles.barTrackToday]}>
                    <View
                      style={[
                        styles.barFill,
                        { height: barPx, backgroundColor: isComplete ? GREEN : PURPLE },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, day.isToday && styles.barLabelToday]}>
                    {day.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Per-habit streaks */}
        {habits.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Current Streaks</Text>
            {habits.map(habit => {
              const streak = getStreak(habit.id);
              return (
                <View key={habit.id} style={styles.streakCard}>
                  <View style={[styles.streakStripe, { backgroundColor: habit.color }]} />
                  <Text style={styles.streakEmoji}>{habit.emoji}</Text>
                  <View style={styles.streakBody}>
                    <Text style={styles.streakName} numberOfLines={1}>{habit.name}</Text>
                    <Text style={styles.streakType}>
                      {habit.type === 'volume' ? `${habit.targetCount}× per day` : 'Once per day'}
                    </Text>
                  </View>
                  <View style={styles.streakRight}>
                    <Text style={[styles.streakNum, { color: streak > 0 ? habit.color : '#D1D5DB' }]}>
                      {streak}
                    </Text>
                    <Text style={styles.streakDay}>{streak === 1 ? 'day' : 'days'}</Text>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Add habits on the Today tab to see your stats.</Text>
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
  subtitle: { color: '#C4B5FD', fontSize: 13, marginTop: 2 },

  scroll: { flex: 1, backgroundColor: '#F5F3FF' },
  content: { padding: 16, paddingBottom: 40, backgroundColor: '#F5F3FF' },

  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  summaryEmoji: { fontSize: 26, marginBottom: 10 },
  summaryNum: { fontSize: 26, fontWeight: '800', color: PURPLE, marginBottom: 6 },
  summaryLabel: { fontSize: 11, color: '#6B7280', textAlign: 'center', lineHeight: 15 },

  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  chartTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 2 },
  chartSubtitle: { fontSize: 11, color: '#9CA3AF', marginBottom: 14 },
  chart: {
    flexDirection: 'row',
    height: BAR_HEIGHT + 44,
    alignItems: 'flex-end',
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: BAR_HEIGHT + 44,
  },
  barFraction: {
    fontSize: 9, color: '#6B7280', marginBottom: 3,
    fontWeight: '600', height: 13,
  },
  barTrack: {
    width: '70%',
    height: BAR_HEIGHT,
    backgroundColor: '#EDE9FE',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barTrackToday: { backgroundColor: '#DDD6FE' },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 10, color: '#6B7280', marginTop: 5, fontWeight: '600' },
  barLabelToday: { color: PURPLE, fontWeight: '800' },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 10 },

  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  streakStripe: {
    position: 'absolute',
    left: 0, top: 0, bottom: 0,
    width: 4,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  streakEmoji: { fontSize: 20, marginLeft: 8, marginRight: 12 },
  streakBody: { flex: 1, marginRight: 8 },
  streakName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  streakType: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  streakRight: { alignItems: 'center', minWidth: 52 },
  streakNum: { fontSize: 26, fontWeight: '800', lineHeight: 30 },
  streakDay: { fontSize: 11, color: '#9CA3AF', marginTop: 1 },

  empty: { padding: 28, alignItems: 'center' },
  emptyText: { color: '#9CA3AF', fontSize: 14, textAlign: 'center' },
});
