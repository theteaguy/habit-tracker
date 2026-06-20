import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HabitsProvider } from './src/context/HabitsContext';
import { initAudio } from './src/utils/sound';
import { requestAndSchedule } from './src/utils/notifications';

import OnboardingScreen from './src/screens/OnboardingScreen';
import TodayScreen from './src/screens/TodayScreen';
import ChallengeScreen from './src/screens/ChallengeScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import StatsScreen from './src/screens/StatsScreen';
import AddHabitScreen from './src/screens/AddHabitScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const PURPLE = '#7C3AED';

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: PURPLE,
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopColor: '#E5E7EB',
          backgroundColor: '#fff',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Today: focused ? 'checkmark-circle' : 'checkmark-circle-outline',
            Challenge: focused ? 'trophy' : 'trophy-outline',
            History: focused ? 'calendar' : 'calendar-outline',
            Stats: focused ? 'bar-chart' : 'bar-chart-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Challenge" component={ChallengeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Stats" component={StatsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [onboardingSeen, setOnboardingSeen] = useState(null);

  useEffect(() => {
    initAudio();
    requestAndSchedule();
    AsyncStorage.getItem('@onboarding_seen').then(val => setOnboardingSeen(!!val));
  }, []);

  if (onboardingSeen === null) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: PURPLE }} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <HabitsProvider>
        <StatusBar style="light" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName={onboardingSeen ? 'Main' : 'Onboarding'}
            screenOptions={{ headerShown: false }}
          >
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Main" component={Tabs} />
            <Stack.Screen
              name="AddHabit"
              component={AddHabitScreen}
              options={{
                headerShown: true,
                presentation: 'modal',
                title: 'New Habit',
                headerStyle: { backgroundColor: PURPLE },
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: '700', color: '#fff' },
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </HabitsProvider>
    </SafeAreaProvider>
  );
}
