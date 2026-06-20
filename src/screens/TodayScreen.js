import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHabits } from '../context/HabitsContext';
import CelebrationOverlay from '../components/CelebrationOverlay';
import { playChime } from '../utils/sound';

const PURPLE = '#7C3AED';

export default function TodayScreen({ navigation }) {
  const { habits, getTodayCount, isCompletedToday, completeHabit } = useHabits();
  const [celebrating, setCelebrating] = useState(false);
  const [celebColor, setCelebColor] = useState(PURPLE);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  const completedCount = habits.filter(h => isCompletedToday(h.id)).length;
  const progress = habits.length > 0 ? completedCount / habits.length : 0;

  function handleTap(habit) {
    const justFinished = completeHabit(habit.id);
    if (justFinished) {
      setCelebColor(habit.color);
      setCelebrating(true);
      playChime();
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header sits outside the ScrollView so its purple bg fills the safe area cleanly */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerSub}>Your habits</Text>
          <Text style={styles.headerDate}>{today}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddHabit')}
        >
          <Ionicons name="add" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        {/* Progress card — sits naturally at the top of the scroll area */}
        <View style={styles.progressCard}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>Today's Progress</Text>
            <Text style={styles.progressCount}>{completedCount} / {habits.length}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <Text style={styles.progressSub}>
            {progress === 1
              ? '🎉 All habits complete!'
              : `${habits.length - completedCount} remaining`}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Habits</Text>

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Tap + to add your first habit</Text>
          </View>
        )}

        {habits.map(habit => {
          const done = isCompletedToday(habit.id);
          const count = getTodayCount(habit.id);

          if (habit.type === 'volume') {
            return (
              <View key={habit.id} style={[styles.card, done && { backgroundColor: habit.color + '18' }]}>
                <View style={[styles.colorStripe, { backgroundColor: habit.color }]} />
                <Text style={styles.cardEmoji}>{habit.emoji}</Text>
                {/* Name and count on one line */}
                <Text style={[styles.cardName, { flex: 1 }]} numberOfLines={1}>{habit.name}</Text>
                <Text style={[styles.cardCount, { color: habit.color }]}>
                  {count}/{habit.targetCount}×
                </Text>
                {done
                  ? (
                    <View style={[styles.checkCircle, { backgroundColor: habit.color }]}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.plusCircle, { backgroundColor: habit.color }]}
                      onPress={() => handleTap(habit)}
                    >
                      <Text style={styles.plusText}>+</Text>
                    </TouchableOpacity>
                  )
                }
              </View>
            );
          }

          return (
            <TouchableOpacity
              key={habit.id}
              style={[styles.card, done && { backgroundColor: habit.color + '18' }]}
              onPress={() => !done && handleTap(habit)}
              activeOpacity={0.75}
            >
              <View style={[styles.colorStripe, { backgroundColor: habit.color }]} />
              <Text style={styles.cardEmoji}>{habit.emoji}</Text>
              <Text style={[styles.cardName, { flex: 1 }, done && styles.strikethrough]} numberOfLines={1}>
                {habit.name}
              </Text>
              <View style={[
                styles.checkbox,
                done && { backgroundColor: habit.color, borderColor: habit.color },
              ]}>
                {done && <Text style={styles.checkText}>✓</Text>}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 32 }} />
      </ScrollView>

      <CelebrationOverlay
        visible={celebrating}
        color={celebColor}
        onDone={() => setCelebrating(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PURPLE },

  header: {
    backgroundColor: PURPLE,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSub: { color: '#C4B5FD', fontSize: 13, fontWeight: '500' },
  headerDate: { color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 2 },
  addBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 22,
    width: 44, height: 44,
    alignItems: 'center', justifyContent: 'center',
  },

  scroll: { flex: 1, backgroundColor: '#F5F3FF' },
  content: { backgroundColor: '#F5F3FF', paddingBottom: 40 },

  progressCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
  },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { fontSize: 14, fontWeight: '600', color: '#374151' },
  progressCount: { fontSize: 14, fontWeight: '700', color: PURPLE },
  progressTrack: { height: 8, backgroundColor: '#EDE9FE', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: PURPLE, borderRadius: 4 },
  progressSub: { color: '#6B7280', fontSize: 12, marginTop: 6 },

  sectionTitle: {
    fontSize: 15, fontWeight: '700', color: '#374151',
    marginHorizontal: 16, marginTop: 20, marginBottom: 10,
  },

  empty: { margin: 16, padding: 28, backgroundColor: '#fff', borderRadius: 16, alignItems: 'center' },
  emptyText: { color: '#9CA3AF', fontSize: 14 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,
    padding: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  colorStripe: {
    position: 'absolute',
    left: 0, top: 0, bottom: 0,
    width: 4,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  cardEmoji: { fontSize: 22, marginLeft: 8, marginRight: 12 },
  cardName: { fontSize: 15, color: '#1F2937', fontWeight: '500' },
  cardCount: { fontSize: 13, fontWeight: '700', marginHorizontal: 10 },
  strikethrough: { textDecorationLine: 'line-through', color: '#9CA3AF' },

  checkbox: {
    width: 28, height: 28, borderRadius: 14,
    borderWidth: 2, borderColor: '#D1D5DB',
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  checkText: { color: '#fff', fontSize: 13, fontWeight: '900', lineHeight: 16 },
  checkCircle: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  plusCircle: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  plusText: { color: '#fff', fontSize: 22, fontWeight: '700', lineHeight: 26 },
});
