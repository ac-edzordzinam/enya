import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Enya Image Validator' }} />
      <Stack.Screen name="camera" options={{ title: 'Take Photo' }} />
      <Stack.Screen name="result" options={{ title: 'Validation Result' }} />
    </Stack>
  );
} 