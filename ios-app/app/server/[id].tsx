import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useServerStore } from '../../store/useServerStore';
import { useServerStats } from '../../hooks/useServerStats';
import { CircularGauge } from '../../components/CircularGauge';
import { StatBar } from '../../components/StatBar';
import { NetworkStats } from '../../components/NetworkStats';
import { formatBytes, formatUptime, getCpuColor, getUsageColor } from '../../utils/format';
import type { Server } from '../../types';

function Detail({ server }: { server: Server }) {
  const { stats, status, networkSpeed } = useServerStats(server);
  const removeServer = useServerStore((s) => s.removeServer);
  const online = status === 'online';

  const confirmDelete = () =>
    Alert.alert('Remove Server', `Remove "${server.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => { removeServer(server.id); router.back(); },
      },
    ]);

  return (
    <>
      <Stack.Screen
        options={{
          title: server.name,
          headerRight: () => (
            <TouchableOpacity onPress={confirmDelete}>
              <Ionicons name="trash-outline" size={20} color="#FF453A" />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  status === 'loading' ? '#8E8E93'
                  : online ? '#30D158'
                  : '#FF453A',
              },
            ]}
          />
          <Text
            style={[
              styles.statusLabel,
              { color: status === 'loading' ? '#8E8E93' : online ? '#30D158' : '#FF453A' },
            ]}
          >
            {status === 'loading' ? 'Connecting…' : online ? 'Online' : 'Offline'}
          </Text>
          {online && stats && (
            <>
              <Text style={styles.hostname}>{stats.hostname}</Text>
              <Text style={styles.uptime}>↑ {formatUptime(stats.uptime)}</Text>
            </>
          )}
        </View>

        {online && stats && (
          <>
            <Label text="Resources" />
            <View style={[styles.card, styles.gaugeRow]}>
              <CircularGauge percent={stats.cpu.percent} label="CPU" color={getCpuColor(stats.cpu.percent)} />
              <CircularGauge percent={stats.memory.percent} label="RAM" color={getUsageColor(stats.memory.percent)} />
              {stats.disks[0] && (
                <CircularGauge percent={stats.disks[0].percent} label="Disk" color={getUsageColor(stats.disks[0].percent)} />
              )}
            </View>

            <Label text="Load Average" />
            <View style={[styles.card, styles.loadRow]}>
              {stats.load_avg.map((v, i) => (
                <View key={i} style={styles.loadItem}>
                  <Text style={styles.loadVal}>{v.toFixed(2)}</Text>
                  <Text style={styles.loadLbl}>{['1m', '5m', '15m'][i]}</Text>
                </View>
              ))}
            </View>

            <Label text="Memory" />
            <View style={styles.card}>
              <StatBar
                label={`${formatBytes(stats.memory.used)} / ${formatBytes(stats.memory.total)}`}
                percent={stats.memory.percent}
              />
              <View style={styles.triRow}>
                <Val label="Used" value={formatBytes(stats.memory.used)} />
                <Val label="Free" value={formatBytes(stats.memory.available)} />
                <Val label="Total" value={formatBytes(stats.memory.total)} />
              </View>
            </View>

            {stats.disks.length > 0 && (
              <>
                <Label text="Storage" />
                <View style={styles.card}>
                  {stats.disks.map((d, i) => (
                    <React.Fragment key={d.mountpoint}>
                      <StatBar
                        label={d.mountpoint}
                        percent={d.percent}
                        detail={`${formatBytes(d.used)} / ${formatBytes(d.total)}`}
                      />
                      {i < stats.disks.length - 1 && <View style={styles.divider} />}
                    </React.Fragment>
                  ))}
                </View>
              </>
            )}

            <Label text="Network" />
            <NetworkStats speedIn={networkSpeed?.in ?? 0} speedOut={networkSpeed?.out ?? 0} />
            <View style={[styles.card, { marginTop: 8 }]}>
              <View style={styles.triRow}>
                <Val label="Total RX" value={formatBytes(stats.network.bytes_recv)} />
                <Val label="Total TX" value={formatBytes(stats.network.bytes_sent)} />
              </View>
            </View>

            <Label text="System" />
            <View style={styles.card}>
              <Info label="Hostname" value={stats.hostname} />
              <Info label="OS" value={stats.os} />
              {stats.kernel && <Info label="Kernel" value={stats.kernel.split('#')[0].trim()} />}
              <Info label="CPU Cores" value={String(stats.cpu.count)} />
              {stats.cpu.freq_mhz != null
                ? <Info label="CPU Freq" value={`${(stats.cpu.freq_mhz / 1000).toFixed(2)} GHz`} last />
                : <Info label="CPU" value={stats.cpu.model ?? 'Unknown'} last />
              }
            </View>
          </>
        )}

        {status === 'offline' && (
          <View style={styles.offline}>
            <Ionicons name="cloud-offline-outline" size={60} color="#3A3A3C" />
            <Text style={styles.offlineTitle}>Server Unreachable</Text>
            <Text style={styles.offlineSub}>
              Make sure the ServerBox agent is running on{`\n`}
              {server.host}:{server.port}{`\n`}
              and your device is connected to the VPN.
            </Text>
          </View>
        )}
      </ScrollView>
    </>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={styles.label}>{text}</Text>;
}

function Val({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.valItem}>
      <Text style={styles.valValue}>{value}</Text>
      <Text style={styles.valLabel}>{label}</Text>
    </View>
  );
}

function Info({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

export default function ServerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const server = useServerStore((s) => s.servers.find((sv) => sv.id === id));

  if (!server) {
    return (
      <>
        <Stack.Screen options={{ title: 'Server' }} />
        <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ color: '#8E8E93' }}>Server not found</Text>
        </View>
      </>
    );
  }

  return <Detail server={server} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  content: { padding: 16, paddingBottom: 52 },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 14,
    padding: 14,
    gap: 8,
    marginBottom: 4,
  },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { fontSize: 14, fontWeight: '600' },
  hostname: { flex: 1, color: '#8E8E93', fontSize: 13, textAlign: 'right' },
  uptime: { color: '#8E8E93', fontSize: 13 },
  label: { color: '#8E8E93', fontSize: 13, fontWeight: '500', marginTop: 20, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: '#1C1C1E', borderRadius: 14, padding: 16 },
  gaugeRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8 },
  loadRow: { flexDirection: 'row', justifyContent: 'space-around' },
  loadItem: { alignItems: 'center', flex: 1, paddingVertical: 8 },
  loadVal: { color: '#FFF', fontSize: 24, fontWeight: '700' },
  loadLbl: { color: '#8E8E93', fontSize: 12, marginTop: 4 },
  triRow: { flexDirection: 'row', marginTop: 12, justifyContent: 'space-around' },
  valItem: { alignItems: 'center', flex: 1 },
  valValue: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  valLabel: { color: '#8E8E93', fontSize: 11, marginTop: 3 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: '#3A3A3C', marginVertical: 8 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11 },
  infoRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#3A3A3C' },
  infoLabel: { color: '#8E8E93', fontSize: 15 },
  infoValue: { color: '#FFF', fontSize: 15, maxWidth: '62%', textAlign: 'right' },
  offline: { marginTop: 80, alignItems: 'center', gap: 16, paddingHorizontal: 32 },
  offlineTitle: { color: '#FFF', fontSize: 20, fontWeight: '600' },
  offlineSub: { color: '#8E8E93', fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
