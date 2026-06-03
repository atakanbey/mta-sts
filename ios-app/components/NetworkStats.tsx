import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatSpeed } from '../utils/format';

interface Props {
  speedIn: number;
  speedOut: number;
}

export function NetworkStats({ speedIn, speedOut }: Props) {
  return (
    <View style={styles.card}>
      <Arrow label="Download" speed={speedIn} color="#30D158" symbol="↓" />
      <View style={styles.sep} />
      <Arrow label="Upload" speed={speedOut} color="#FF9F0A" symbol="↑" />
    </View>
  );
}

function Arrow({
  label, speed, color, symbol,
}: { label: string; speed: number; color: string; symbol: string }) {
  return (
    <View style={styles.item}>
      <Text style={[styles.symbol, { color }]}>{symbol}</Text>
      <View>
        <Text style={styles.speed}>{formatSpeed(speed)}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  symbol: { fontSize: 28, fontWeight: '700' },
  speed: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  label: { color: '#8E8E93', fontSize: 12, marginTop: 2 },
  sep: { width: 1, height: 44, backgroundColor: '#2C2C2E', marginHorizontal: 8 },
});
