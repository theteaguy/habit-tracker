import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHabits, todayStr } from '../context/HabitsContext';

const PURPLE = '#7C3AED';

export default function HistoryScreen() {
  const { getHistoryDays } = useHabits();
  const [expandedDate, setExpandedDate] = useState(null);
  const days = getHistoryDays(14);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>Last 14 days</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {days.map(day => {
          const done = day.habits.filter(h => h.done).length;
          const isToday = day.date === todayStr();
          const isOpen = expandedDate === day.date;
          const ratio = day.habits.length > 0 ? done / day.habits.length : 0;

          return (
            <TouchableOpacity
              key={day.date}
              style={styles.dayCard}
              onPress={() => setExpandedDate(isOpen ? null : day.date)}
              activeOpacity={0.8}
            >
              <View style={styles.dayRow}>
                {/* Completion ring */}
                <View style={styles.ringWrap}>
                  <View style={[styles.ring, {
                    borderColor: ratio === 1 ? '#059669' : ratio > 0 ? PURPLE : '#E5E7EB',
                  }]}>
                    <Text style={[styles.ringNum, {
                      color: ratio === 1 ? '#059669' : ratio > 0 ? PURPLE : '#9CA3AF',
                    }]}>
                      {done}
                    </Text>
                  </View>
                </View>

                <View style={styles.dayInfo}>
                  <Text style={styles.dayLabel}>{isToday ? 'Today' : day.label}</Text>
                  <Text style={styles.dayWeekday}>{day.weekday}</Text>
                </View>

                <View style={styles.dotRow}>
                  {day.habits.map(h => (
                    <View
                      key={h.id}
                      style={[styles.dot, { backgroundColor: h.done ? h.color : '#E5E7EB' }]}
                    />
                  ))}
                </View>

                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#9CA3AF"
                  style={{ marginLeft: 8 }}
                />
              </View>

              {isOpen && (
                <View style={styles.expanded}>
                  {day.habits.length === 0 && (
                    <Text style={styles.noHabits}>No habits tracked yet.</Text>
                  )}
                  {day.habits.map(h => (
                    <View key={h.id} style={styles.habitRow}>
                      <Text style={styles.habitEmoji}>{h.emoji}</Text>
                      <Text style={[styles.habitName, !h.done && styles.habitNameDim]}>
                        {h.name}
                      </Text>
                      {h.type === 'volume' && (
                        <Text style={[styles.habitCount, { color: h.done ? h.color : '#9CA3AF' }]}>
                          {h.count}/{h.targetCount}
                        </Text>
                      )}
                      <View style={styles.habitCheck}>
                        {h.done
                          ? <Text style={[styles.habitCheckText, { color: h.color }]}>✓</Text>
                          : <Text style={styles.habitCheckTextDim}>✗</Text>}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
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

  dayCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 10,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  dayRow: { flexDirection: 'row', alignItems: 'center' },
  ringWrap: { marginRight: 12 },
  ring: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 2.5,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff',
  },
  ringNum: { fontSize: 14, fontWeight: '800' },
  dayInfo: { flex: 1 },
  dayLabel: { fontSize: 15, fontWeight: '700', color: '#1F2937' },
  dayWeekday: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  dotRow: { flexDirection: 'row', gap: 4, flexWrap: 'wrap', maxWidth: 80 },
  dot: { width: 10, height: 10, borderRadius: 5 },

  expanded: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    backgroundColor: '#fff',
  },
  noHabits: { color: '#9CA3AF', fontSize: 13 },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  habitEmoji: { fontSize: 16, marginRight: 10 },
  habitName: { flex: 1, fontSize: 14, color: '#1F2937', fontWeight: '500' },
  habitNameDim: { color: '#9CA3AF' },
  habitCount: { fontSize: 13, fontWeight: '600', marginRight: 8 },
  habitCheck: { width: 22, alignItems: 'center' },
  habitCheckText: { fontSize: 15, fontWeight: '800' },
  habitCheckTextDim: { fontSize: 14, color: '#D1D5DB', fontWeight: '700' },
});
