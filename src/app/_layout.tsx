import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { AppProvider } from '../state/app'
import { color } from '../theme'

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold })
  // If fonts fail to load, carry on with the system font.
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: color.base }} />
  return (
    <SafeAreaProvider style={{ backgroundColor: color.base }}>
      <StatusBar style="light" />
      <AppProvider>
        {/* Keeps the phone layout from stretching on tablets. */}
        <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.base } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
            <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          </Stack>
        </View>
      </AppProvider>
    </SafeAreaProvider>
  )
}
