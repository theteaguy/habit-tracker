import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

export default function CelebrationOverlay({ visible, color, onDone }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    scale.setValue(0);
    opacity.setValue(0);
    ring1.setValue(0);
    ring2.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.timing(ring1, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(ring2, { toValue: 1, duration: 800, delay: 100, useNativeDriver: true }),
      ]),
      Animated.delay(700),
      Animated.timing(opacity, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(() => onDone());
  }, [visible]);

  if (!visible) return null;

  const ring1Scale = ring1.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.2] });
  const ring1Opacity = ring1.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.6, 0.3, 0] });
  const ring2Scale = ring2.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.8] });
  const ring2Opacity = ring2.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.4, 0.15, 0] });

  return (
    <Animated.View style={[styles.overlay, { opacity }]} pointerEvents="none">
      {/* Ripple rings */}
      <Animated.View style={[
        styles.ring,
        { borderColor: color, transform: [{ scale: ring2Scale }], opacity: ring2Opacity }
      ]} />
      <Animated.View style={[
        styles.ring,
        { borderColor: color, transform: [{ scale: ring1Scale }], opacity: ring1Opacity }
      ]} />

      {/* Burst circle */}
      <Animated.View style={[styles.burst, { backgroundColor: color, transform: [{ scale }] }]}>
        <Text style={styles.burstEmoji}>✨</Text>
        <Text style={styles.burstText}>Done!</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    zIndex: 99,
  },
  ring: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 3,
  },
  burst: {
    width: 130,
    height: 130,
    borderRadius: 65,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstEmoji: { fontSize: 38 },
  burstText: { color: '#fff', fontWeight: '800', fontSize: 18, marginTop: 4 },
});
