import React, { useState } from 'react';
import {
  View, Text, StyleSheet,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PURPLE = '#7C3AED';
const { width } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '📝',
    title: 'Build your habits',
    desc: 'Create daily habits or volume-based goals — anything from "Morning workout" to "Drink 8 glasses of water". Simple and flexible.',
  },
  {
    emoji: '✅',
    title: 'Track every day',
    desc: 'Check off habits as you complete them. Watch your streaks grow and feel the momentum build with every tap.',
  },
  {
    emoji: '🏆',
    title: 'Accept challenges',
    desc: 'Take on a 3-day, 7-day, or custom challenge. Complete every habit every day and unlock your reward.',
  },
  {
    emoji: '🔔',
    title: 'Stay on track',
    desc: 'Set a custom reminder time for each habit so you\'re nudged at exactly the right moment, every day.',
  },
];

export default function OnboardingScreen({ navigation }) {
  const [page, setPage] = useState(0);
  const slide = SLIDES[page];
  const isLast = page === SLIDES.length - 1;

  async function handleNext() {
    if (isLast) {
      await AsyncStorage.setItem('@onboarding_seen', '1');
      navigation.replace('Main');
    } else {
      setPage(p => p + 1);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Progress dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === page && styles.dotActive]}
            />
          ))}
        </View>

        {/* Slide content */}
        <View style={styles.slideContent}>
          <Text style={styles.emoji}>{slide.emoji}</Text>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.desc}>{slide.desc}</Text>
        </View>

        {/* Navigation */}
        <View style={styles.footer}>
          {page > 0 ? (
            <TouchableOpacity onPress={() => setPage(p => p - 1)} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>
              {isLast ? 'Get Started' : 'Next →'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Skip */}
        {!isLast && (
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={async () => {
              await AsyncStorage.setItem('@onboarding_seen', '1');
              navigation.replace('Main');
            }}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PURPLE },
  container: {
    flex: 1,
    backgroundColor: PURPLE,
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 32,
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 48,
  },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: { backgroundColor: '#fff', width: 24 },

  slideContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 80, marginBottom: 28 },
  title: {
    fontSize: 28, fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  desc: {
    fontSize: 16, lineHeight: 24,
    color: '#C4B5FD',
    textAlign: 'center',
    maxWidth: 320,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    gap: 12,
  },
  backBtn: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  backBtnText: { color: '#C4B5FD', fontSize: 15, fontWeight: '600' },

  nextBtn: {
    flex: 2,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextBtnText: { color: PURPLE, fontWeight: '800', fontSize: 16 },

  skipBtn: { alignItems: 'center', marginTop: 16 },
  skipText: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },
});
