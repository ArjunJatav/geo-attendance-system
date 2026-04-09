/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
}));

jest.mock('react-native-geolocation-service', () => ({
  watchPosition: jest.fn(() => 1),
  clearWatch: jest.fn(),
  stopObserving: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({children}: {children?: React.ReactNode}) => {
    const {View} = require('react-native');
    return <View>{children}</View>;
  },
  useFocusEffect: (effect: () => void) => {
    effect();
  },
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => {
    const {View} = require('react-native');
    const Navigator = ({children}: {children?: React.ReactNode}) => (
      <View>{children}</View>
    );
    const Screen = ({children}: {children?: React.ReactNode}) => (
      <View>{children}</View>
    );
    return {Navigator, Screen};
  },
}));

jest.mock('react-native-maps', () => {
  const {View} = require('react-native');

  const MockMapView = ({children}: {children?: React.ReactNode}) => (
    <View>{children}</View>
  );

  return {
    __esModule: true,
    default: MockMapView,
    Marker: ({children}: {children?: React.ReactNode}) => <View>{children}</View>,
    Circle: () => null,
  };
});

jest.mock('react-native-webview', () => {
  const {View} = require('react-native');
  return {
    __esModule: true,
    default: () => <View />,
  };
});

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
