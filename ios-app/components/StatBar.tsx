import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getUsageColor } from '../utils/format';

interface Props {
  label: string;
  percent: number;
  detail?: string;
}

export function StatBar({ label, percent, detail }: Props) {
  const color = getUsageColor(percent);
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.detail}>{detail ?? `${Math.round(percent)}%`}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(percent, 100)}%` as any, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginVertical: 5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  label: { color: '#EBEBF5', fontSize: 14 },
  detail: { color: '#8E8E93', fontSize: 13 },
  track: { height: 6, backgroundColor: '#2C2C2E', borderRadius: 3 },
  fill: { height: 6, borderRadius: 3 },
});
