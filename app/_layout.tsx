import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AdminProvider } from '@/contexts/AdminContext';
import { BookProvider } from '@/contexts/BookContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { NotificationProvider } from '../contexts/NotificationContext';
import { ThemeProvider as CustomThemeProvider } from '../contexts/ThemeContext';


export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <CustomThemeProvider>
      <NotificationProvider>
        <AdminProvider>
          <BookProvider>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <Stack initialRouteName="splash">
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen name="(admin)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="modal"
                  options={{ presentation: 'modal', title: 'Modal' }}
                />
                <Stack.Screen name="splash" options={{ headerShown: false }} />
              </Stack>
            </ThemeProvider>
          </BookProvider>
        </AdminProvider>
      </NotificationProvider>
      <StatusBar style="light" />
    </CustomThemeProvider>
  );
}
