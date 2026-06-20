import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';

const HabitsContext = createContext(null);
const STORAGE_KEY = '@habits_v2';

// Use local date (not UTC) to avoid midnight timezone bugs
export function localDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayStr() {
  return localDateStr();
}

const DEFAULT_HABITS = [
  { id: '1', name: 'Morning workout', emoji: '🏋️', color: '#7C3AED', type: 'daily', targetCount: 1, createdAt: new Date().toISOString(), reminderEnabled: false, reminderHour: 8, reminderMinute: 0 },
  { id: '2', name: 'Read 30 min', emoji: '📚', color: '#2563EB', type: 'daily', targetCount: 1, createdAt: new Date().toISOString(), reminderEnabled: false, reminderHour: 20, reminderMinute: 0 },
  { id: '3', name: 'Drink water', emoji: '💧', color: '#0891B2', type: 'volume', targetCount: 8, createdAt: new Date().toISOString(), reminderEnabled: false, reminderHour: 12, reminderMinute: 0 },
];

export function HabitsProvider({ children }) {
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState({});
  const [challenge, setChallenge] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (loaded) saveData();
  }, [habits, logs, challenge, loaded]);

  async function loadData() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        setHabits(d.habits ?? DEFAULT_HABITS);
        setLogs(d.logs ?? {});
        setChallenge(d.challenge ?? null);
      } else {
        setHabits(DEFAULT_HABITS);
      }
    } catch {
      setHabits(DEFAULT_HABITS);
    }
    setLoaded(true);
  }

  async function saveData() {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ habits, logs, challenge }));
    } catch {}
  }

  function getTodayCount(habitId) {
    return logs[todayStr()]?.[habitId] ?? 0;
  }

  function isCompletedToday(habitId) {
    const h = habits.find(x => x.id === habitId);
    if (!h) return false;
    return getTodayCount(habitId) >= h.targetCount;
  }

  function completeHabit(habitId) {
    const h = habits.find(x => x.id === habitId);
    if (!h) return false;
    const current = getTodayCount(habitId);
    if (current >= h.targetCount) return false;
    const next = current + 1;
    const justFinished = next >= h.targetCount;
    setLogs(prev => ({
      ...prev,
      [todayStr()]: { ...(prev[todayStr()] ?? {}), [habitId]: next },
    }));
    if (justFinished) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    return justFinished;
  }

  async function scheduleHabitReminder(habit) {
    try {
      await Notifications.cancelScheduledNotificationAsync(`habit-${habit.id}`).catch(() => {});
      if (!habit.reminderEnabled) return;
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') return;
      await Notifications.scheduleNotificationAsync({
        identifier: `habit-${habit.id}`,
        content: {
          title: `${habit.emoji} ${habit.name}`,
          body: 'Time to work on your habit!',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: habit.reminderHour ?? 9,
          minute: habit.reminderMinute ?? 0,
        },
      });
    } catch {}
  }

  async function addHabit(data) {
    const newHabit = { ...data, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setHabits(prev => [...prev, newHabit]);
    scheduleHabitReminder(newHabit);
  }

  async function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id));
    try { await Notifications.cancelScheduledNotificationAsync(`habit-${id}`); } catch {}
  }

  function getStreak(habitId) {
    const h = habits.find(x => x.id === habitId);
    if (!h) return 0;
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = localDateStr(d);
      if ((logs[ds]?.[habitId] ?? 0) >= h.targetCount) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  function startChallenge(days = 3) {
    setChallenge({ startDate: todayStr(), days, completed: false });
  }

  function dismissChallenge() {
    setChallenge(null);
  }

  function getChallengeProgress() {
    if (!challenge) return null;
    let daysCompleted = 0;
    for (let i = 0; i < challenge.days; i++) {
      const d = new Date(challenge.startDate + 'T12:00:00');
      d.setDate(d.getDate() + i);
      const ds = localDateStr(d);
      const allDone = habits.every(h => (logs[ds]?.[h.id] ?? 0) >= h.targetCount);
      if (allDone) daysCompleted++;
    }
    return { ...challenge, daysCompleted, isComplete: daysCompleted >= challenge.days };
  }

  function getWeeklyStats() {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const ds = localDateStr(d);
      const completed = habits.filter(h => (logs[ds]?.[h.id] ?? 0) >= h.targetCount).length;
      return {
        date: ds,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        isToday: ds === todayStr(),
        completed,
        total: habits.length,
        ratio: habits.length > 0 ? completed / habits.length : 0,
      };
    });
  }

  function getHistoryDays(n = 14) {
    return Array.from({ length: n }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (n - 1 - i));
      const ds = localDateStr(d);
      return {
        date: ds,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
        habits: habits.map(h => ({
          ...h,
          count: logs[ds]?.[h.id] ?? 0,
          done: (logs[ds]?.[h.id] ?? 0) >= h.targetCount,
        })),
      };
    }).reverse();
  }

  // DEV: fill in all habits as done for the past N days and align challenge start
  function devSimulateDays(daysCount) {
    const newLogs = { ...logs };
    for (let i = 0; i < daysCount; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = localDateStr(d);
      newLogs[ds] = {};
      habits.forEach(h => { newLogs[ds][h.id] = h.targetCount; });
    }
    setLogs(newLogs);
    if (challenge) {
      const startD = new Date();
      startD.setDate(startD.getDate() - (daysCount - 1));
      setChallenge(prev => ({ ...prev, startDate: localDateStr(startD) }));
    }
  }

  function devClearData() {
    setLogs({});
    setChallenge(null);
  }

  return (
    <HabitsContext.Provider value={{
      habits, logs, challenge, loaded,
      getTodayCount, isCompletedToday, completeHabit,
      addHabit, deleteHabit, getStreak,
      startChallenge, dismissChallenge,
      getChallengeProgress, getWeeklyStats, getHistoryDays,
      devSimulateDays, devClearData,
    }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  return useContext(HabitsContext);
}
