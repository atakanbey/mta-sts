import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { Server, ServerState } from '../types';
import { getCpuColor, getUsageColor } from '../utils/format';

interface Props {
  server: Server;
  state: ServerState;
  onPress: () => void;
}

export function ServerCard({ server, state, onPress }: Props) {
  const { stats, status } = state;
  const online = status === 'online';
  const loading = status === 'loading';
  const dotColor = loading ? '#8E8E93' : online ? '#30D158' : '#FF453A';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={[styles.colorBar, { backgroundColor: server.color }]} />
        <View style={styles.meta}>
          <Text style={styles.name}>{server.name}</Text>
          <Text style={styles.host}>{server.host}:{server.port}</Text>
        </View>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <Text style={[styles.statusText, { color: dotColor }]}>
          {loading ? 'Connecting' : online ? 'Online' : 'Offline'}
        </Text>
      </View>

      {online && stats ? (
        <View style={styles.pills}>
          <Pill label="CPU" value={`${Math.round(stats.cpu.percent)}%`} color={getCpuColor(stats.cpu.percent)} />
          <Pill label="RAM" value={`${Math.round(stats.memory.percent)}%`} color={getUsageColor(stats.memory.percent)} />
          {stats.disks[0] && (
            <Pill label="Disk" value={`${Math.round(stats.disks[0].percent)}%`} color={getUsageColor(stats.disks[0].percent)} />
          )}
          <Pill label="Load" value={stats.load_avg[0].toFixed(1)} neutral />
        </View>
      ) : !loading ? (
        <Text style={styles.offline}>Unable to reach server</Text>
      ) : (
        <Text style={styles.offline}>Connecting to {server.host}…</Text>
      )}
    </TouchableOpacity>
  );
}

function Pill({
  label, value, color, neutral,
}: { label: string; value: string; color?: string; neutral?: boolean }) {
  return (
    <View style={styles.pill}>
      <Text style={[styles.pillVal, { color: neutral ? '#FFFFFF' : (color ?? '#FFFFFF') }]}>{value}</Text>
      <Text style={styles.pillLbl}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  colorBar: { width: 4, height: 40, borderRadius: 2 },
  meta: { flex: 1 },
  name: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  host: { color: '#8E8E93', fontSize: 12, marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '500' },
  pills: { flexDirection: 'row', gap: 8 },
  pill: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  pillVal: { fontSize: 15, fontWeight: '700' },
  pillLbl: { color: '#8E8E93', fontSize: 11, marginTop: 3 },
  offline: { color: '#636366', fontSize: 13, textAlign: 'center', paddingVertical: 8 },
});
