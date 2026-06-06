import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts, DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { format } from 'date-fns';
import * as SplashScreen from 'expo-splash-screen';

import { COLORS, SPACING, RADIUS } from './src/theme/colors';
import { FONTS } from './src/theme/typography';
import { initDatabase } from './src/db/database';
import { useRoutineStore } from './src/store/routineStore';
import { scheduleAllNotifications } from './src/services/notifications';
import { AppNavigator } from './src/navigation/AppNavigator';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
    DMSerifDisplay_400Regular,
  });
  const [dbReady, setDbReady] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const loadDayLog = useRoutineStore((s) => s.loadDayLog);

  useEffect(() => {
    async function bootstrap() {
      try {
        await initDatabase();
        setDbReady(true);

        const today = format(new Date(), 'yyyy-MM-dd');
        await loadDayLog(today);

        await scheduleAllNotifications();
      } catch (error) {
        console.error('App bootstrap failed:', error);
      } finally {
        setAppReady(true);
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    if (fontsLoaded && dbReady && appReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, dbReady, appReady]);

  if (!fontsLoaded || !dbReady || !appReady) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashTitle}>Daily Routine</Text>
        <Text style={styles.splashSubtitle}>Tracker</Text>
        <StatusBar barStyle="light-content" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  splash: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: {
    ...FONTS.heading1,
    fontSize: 36,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  splashSubtitle: {
    ...FONTS.heading1,
    fontSize: 36,
    color: COLORS.accent,
    textAlign: 'center',
  },
});
