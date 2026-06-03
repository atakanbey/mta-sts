import React from 'react';
import { FlatList, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useServerStore } from '../store/useServerStore';
import { ServerCard } from '../components/ServerCard';
import { useServerStats } from '../hooks/useServerStats';
import type { Server } from '../types';

function ServerRow({ server }: { server: Server }) {
  const state = useServerStats(server);
  return (
    <ServerCard
      server={server}
      state={state}
      onPress={() => router.push(`/server/${server.id}`)}
    />
  );
}

export default function Dashboard() {
  const servers = useServerStore((s) => s.servers);

  return (
    <View style={styles.root}>
      <FlatList
        data={servers}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <ServerRow server={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState />}
      />
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/add-server')}>
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

function EmptyState() {
  return (
    <View style={styles.empty}>
      <Ionicons name="server-outline" size={72} color="#3A3A3C" />
      <Text style={styles.emptyTitle}>No Servers Yet</Text>
      <Text style={styles.emptySub}>Tap + to add a Linux server on your VPN</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  list: { paddingTop: 12, paddingBottom: 120 },
  empty: { alignItems: 'center', marginTop: 130, gap: 12 },
  emptyTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '600' },
  emptySub: { color: '#8E8E93', fontSize: 15, textAlign: 'center', paddingHorizontal: 40 },
  fab: {
    position: 'absolute', bottom: 36, right: 20,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#0A84FF',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0A84FF', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45, shadowRadius: 10, elevation: 10,
  },
});
