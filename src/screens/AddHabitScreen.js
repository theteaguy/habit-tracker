import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useHabits } from '../context/HabitsContext';

const COLORS = ['#7C3AED', '#2563EB', '#059669', '#D97706', '#DC2626', '#DB2777'];
const EMOJIS = [
  '🏋️', '📚', '💧', '🧘', '🏃', '🥗', '😴', '💊',
  '✏️', '🎵', '🧹', '☀️', '🧠', '💻', '🎯', '🌿',
  '🏊', '🚴', '🍎', '🌅', '🧗',
];

function pad(n) { return String(n).padStart(2, '0'); }

export default function AddHabitScreen({ navigation }) {
  const { addHabit } = useHabits();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('⭐');
  const [color, setColor] = useState('#7C3AED');
  const [type, setType] = useState('daily');
  const [targetCount, setTargetCount] = useState(3);

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderHour, setReminderHour] = useState(9);
  const [reminderMinute, setReminderMinute] = useState(0);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  function formatTime() {
    const period = reminderHour < 12 ? 'AM' : 'PM';
    const h = reminderHour === 0 ? 12 : reminderHour > 12 ? reminderHour - 12 : reminderHour;
    return `${h}:${pad(reminderMinute)} ${period}`;
  }

  function save() {
    if (!name.trim()) return;
    addHabit({
      name: name.trim(),
      emoji,
      color,
      type,
      targetCount: type === 'daily' ? 1 : targetCount,
      reminderEnabled,
      reminderHour,
      reminderMinute,
    });
    navigation.goBack();
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#F5F3FF' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* NAME */}
        <Text style={styles.label}>Habit Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Morning Run"
          placeholderTextColor="#9CA3AF"
          returnKeyType="done"
          autoFocus
        />

        {/* ICON */}
        <Text style={styles.label}>Icon</Text>
        <View style={styles.emojiGrid}>
          {EMOJIS.map(e => (
            <TouchableOpacity
              key={e}
              style={[
                styles.emojiBtn,
                emoji === e && { borderColor: color, backgroundColor: color + '22' },
              ]}
              onPress={() => setEmoji(e)}
            >
              <Text style={styles.emojiText}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* COLOR */}
        <Text style={styles.label}>Color</Text>
        <View style={styles.colorRow}>
          {COLORS.map(c => (
            <TouchableOpacity
              key={c}
              style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorSelected]}
              onPress={() => setColor(c)}
            >
              {color === c && <Text style={styles.colorCheck}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>

        {/* TYPE */}
        <Text style={styles.label}>Type</Text>
        <View style={styles.typeRow}>
          {[
            { key: 'daily', label: 'Daily', sub: 'Once per day' },
            { key: 'volume', label: 'Volume', sub: 'Multiple times' },
          ].map(t => (
            <TouchableOpacity
              key={t.key}
              style={[styles.typeBtn, type === t.key && { backgroundColor: color, borderColor: color }]}
              onPress={() => setType(t.key)}
            >
              <Text style={[styles.typeBtnText, { color: type === t.key ? '#fff' : '#1F2937' }]}>
                {t.label}
              </Text>
              <Text style={[styles.typeBtnSub, { color: type === t.key ? 'rgba(255,255,255,0.8)' : '#6B7280' }]}>
                {t.sub}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TARGET COUNT */}
        {type === 'volume' && (
          <View>
            <Text style={styles.label}>Daily Target</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={[styles.counterBtn, { backgroundColor: color }]}
                onPress={() => setTargetCount(n => Math.max(2, n - 1))}
              >
                <Text style={styles.counterBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.counterValue}>{targetCount}</Text>
              <TouchableOpacity
                style={[styles.counterBtn, { backgroundColor: color }]}
                onPress={() => setTargetCount(n => Math.min(20, n + 1))}
              >
                <Text style={styles.counterBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* REMINDER */}
        <Text style={styles.label}>Daily Reminder</Text>
        <View style={[styles.reminderCard, reminderEnabled && { borderColor: color + '60' }]}>
          {/* Toggle row */}
          <TouchableOpacity
            style={styles.reminderToggleRow}
            onPress={() => {
              const next = !reminderEnabled;
              setReminderEnabled(next);
              if (next) setTimePickerOpen(true);
              else setTimePickerOpen(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.reminderBell}>🔔</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>Remind me daily</Text>
              <Text style={[styles.reminderSub, reminderEnabled && { color }]}>
                {reminderEnabled ? `Set for ${formatTime()}` : 'Not set'}
              </Text>
            </View>
            <View style={[styles.toggle, reminderEnabled && { backgroundColor: color }]}>
              <View style={[styles.toggleThumb, reminderEnabled && styles.toggleThumbOn]} />
            </View>
          </TouchableOpacity>

          {/* Time picker — shown when enabled and open */}
          {reminderEnabled && timePickerOpen && (
            <View style={styles.timePicker}>
              <View style={styles.divider} />
              <Text style={styles.timePickerHeading}>Choose time</Text>
              <View style={styles.timeRow}>
                {/* Hour */}
                <View style={styles.timeCol}>
                  <TouchableOpacity style={styles.timeArrowBtn} onPress={() => setReminderHour(h => (h + 1) % 24)}>
                    <Text style={[styles.timeArrow, { color }]}>▲</Text>
                  </TouchableOpacity>
                  <Text style={styles.timeNum}>{pad(reminderHour)}</Text>
                  <TouchableOpacity style={styles.timeArrowBtn} onPress={() => setReminderHour(h => (h - 1 + 24) % 24)}>
                    <Text style={[styles.timeArrow, { color }]}>▼</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.timeSep}>:</Text>
                {/* Minute */}
                <View style={styles.timeCol}>
                  <TouchableOpacity style={styles.timeArrowBtn} onPress={() => setReminderMinute(m => (m + 15) % 60)}>
                    <Text style={[styles.timeArrow, { color }]}>▲</Text>
                  </TouchableOpacity>
                  <Text style={styles.timeNum}>{pad(reminderMinute)}</Text>
                  <TouchableOpacity style={styles.timeArrowBtn} onPress={() => setReminderMinute(m => (m - 15 + 60) % 60)}>
                    <Text style={[styles.timeArrow, { color }]}>▼</Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.timeAmPm, { color }]}>{reminderHour < 12 ? 'AM' : 'PM'}</Text>
              </View>

              {/* Confirm button */}
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: color }]}
                onPress={() => setTimePickerOpen(false)}
              >
                <Text style={styles.confirmBtnText}>✓ Confirm — remind me at {formatTime()}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Summary row when set and picker is closed */}
          {reminderEnabled && !timePickerOpen && (
            <View style={styles.reminderSummary}>
              <View style={styles.divider} />
              <View style={styles.reminderSummaryRow}>
                <Text style={[styles.reminderSummaryText, { color }]}>
                  ✓ You'll be reminded at {formatTime()}
                </Text>
                <TouchableOpacity onPress={() => setTimePickerOpen(true)}>
                  <Text style={[styles.reminderEditLink, { color }]}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* SAVE */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: color }, !name.trim() && { opacity: 0.4 }]}
          onPress={save}
          disabled={!name.trim()}
        >
          <Text style={styles.saveBtnText}>Add Habit</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F5F3FF' },
  content: { padding: 20, paddingBottom: 60, backgroundColor: '#F5F3FF' },

  label: {
    fontSize: 12, fontWeight: '700', color: '#4B5563',
    marginTop: 22, marginBottom: 10,
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#111827',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },

  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: {
    width: 52, height: 52, borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#E5E7EB',
  },
  emojiText: { fontSize: 24 },

  colorRow: { flexDirection: 'row', gap: 14 },
  colorDot: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
  },
  colorSelected: {
    borderWidth: 3, borderColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  colorCheck: { color: '#fff', fontSize: 16, fontWeight: '900' },

  typeRow: { flexDirection: 'row', gap: 12 },
  typeBtn: {
    flex: 1, padding: 14, borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 2, borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  typeBtnText: { fontSize: 15, fontWeight: '700' },
  typeBtnSub: { fontSize: 11, marginTop: 2 },

  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  counterBtn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  counterBtnText: { color: '#fff', fontSize: 24, fontWeight: '700', lineHeight: 28 },
  counterValue: { fontSize: 32, fontWeight: '800', color: '#1F2937', minWidth: 48, textAlign: 'center' },

  reminderCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  reminderToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  reminderBell: { fontSize: 20 },
  reminderTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  reminderSub: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },

  toggle: {
    width: 46, height: 26, borderRadius: 13,
    backgroundColor: '#D1D5DB', padding: 3,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#fff', alignSelf: 'flex-start',
  },
  toggleThumbOn: { alignSelf: 'flex-end' },

  divider: { height: 1, backgroundColor: '#F3F4F6', marginHorizontal: 14 },

  timePicker: { paddingHorizontal: 14, paddingBottom: 14 },
  timePickerHeading: { fontSize: 12, fontWeight: '600', color: '#6B7280', marginTop: 12, marginBottom: 12 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  timeCol: { alignItems: 'center', minWidth: 52 },
  timeArrowBtn: { padding: 6 },
  timeArrow: { fontSize: 13, fontWeight: '700' },
  timeNum: {
    fontSize: 28, fontWeight: '800', color: '#1F2937',
    backgroundColor: '#F9FAFB', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
    textAlign: 'center', minWidth: 52,
  },
  timeSep: { fontSize: 28, fontWeight: '800', color: '#374151', marginBottom: 4 },
  timeAmPm: { fontSize: 15, fontWeight: '700', marginLeft: 4 },

  confirmBtn: {
    borderRadius: 10, paddingVertical: 12,
    alignItems: 'center',
  },
  confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  reminderSummary: { paddingBottom: 12 },
  reminderSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  reminderSummaryText: { fontSize: 13, fontWeight: '600' },
  reminderEditLink: { fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },

  saveBtn: {
    marginTop: 36, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
