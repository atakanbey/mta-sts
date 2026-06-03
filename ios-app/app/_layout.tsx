import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#1C1C1E' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { color: '#FFFFFF', fontWeight: '600' },
          contentStyle: { backgroundColor: '#000000' },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'ServerBox',
            headerLargeTitle: true,
            headerLargeTitleStyle: { color: '#FFFFFF' },
          }}
        />
        <Stack.Screen
          name="add-server"
          options={{ title: 'Add Server', presentation: 'modal' }}
        />
        <Stack.Screen name="server/[id]" />
      </Stack>
    </GestureHandlerRootView>
  );
}
