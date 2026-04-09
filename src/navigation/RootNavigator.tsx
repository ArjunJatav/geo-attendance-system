import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {HistoryScreen} from '../screens/HistoryScreen';
import {TrackingScreen} from '../screens/TrackingScreen';
import {COLORS} from '../theme/colors';
import {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Tracking"
        screenOptions={{
          headerStyle: {backgroundColor: COLORS.surface},
          headerTitleStyle: {fontWeight: '700'},
          contentStyle: {backgroundColor: COLORS.pageBackground},
          headerTintColor: COLORS.text,
        }}>
        <Stack.Screen
          name="Tracking"
          component={TrackingScreen}
          options={{title: 'Live Tracking'}}
        />
        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{title: 'Attendance History'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
