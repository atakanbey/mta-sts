import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useServerStore } from '../store/useServerStore';

export default function AddServer() {
  const [name, setName] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('9090');
  const [apiKey, setApiKey] = useState('');
  const addServer = useServerStore((s) => s.addServer);

  const save = () => {
    if (!name.trim() || !host.trim()) {
      Alert.alert('Required Fields', 'Please enter a name and host address.');
      return;
    }
    const p = parseInt(port, 10);
    if (isNaN(p) || p < 1 || p > 65535) {
      Alert.alert('Invalid Port', 'Port must be between 1 and 65535.');
      return;
    }
    addServer({ name: name.trim(), host: host.trim(), port: p, apiKey: apiKey.trim() });
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SectionLabel text="SERVER" />
        <View style={styles.group}>
          <Row label="Name" value={name} onChange={setName} placeholder="Web Server 01" />
          <Sep />
          <Row label="Host / IP" value={host} onChange={setHost} placeholder="10.8.0.2" type="url" />
          <Sep />
          <Row label="Port" value={port} onChange={setPort} placeholder="9090" type="number-pad" />
        </View>

        <SectionLabel text="SECURITY (OPTIONAL)" />
        <View style={styles.group}>
          <Row label="API Key" value={apiKey} onChange={setApiKey} placeholder="Leave blank to disable" secure />
        </View>
        <Text style={styles.hint}>
          Set the same key in the agent with --api-key to protect your endpoint.
        </Text>

        <TouchableOpacity style={styles.btn} onPress={save}>
          <Text style={styles.btnText}>Add Server</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SectionLabel({ text }: { text: string }) {
  return <Text style={styles.section}>{text}</Text>;
}

function Sep() {
  return <View style={styles.sep} />;
}

function Row({
  label, value, onChange, placeholder, type, secure,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: any; secure?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#3A3A3C"
        keyboardType={type}
        secureTextEntry={secure}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  content: { padding: 20, paddingTop: 24 },
  section: { color: '#8E8E93', fontSize: 12, fontWeight: '500', marginBottom: 8, marginLeft: 16, marginTop: 24 },
  group: { backgroundColor: '#1C1C1E', borderRadius: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  rowLabel: { color: '#FFFFFF', fontSize: 16, width: 86 },
  input: { flex: 1, color: '#FFFFFF', fontSize: 16, textAlign: 'right' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: '#3A3A3C', marginLeft: 16 },
  hint: { color: '#636366', fontSize: 12, marginTop: 8, marginLeft: 16 },
  btn: {
    backgroundColor: '#0A84FF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
});
