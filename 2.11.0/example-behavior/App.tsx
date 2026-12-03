/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import React, { useState, useEffect } from 'react';
import { StatusBar, Modal, Appearance, LogBox, NativeEventEmitter, NativeModules } from 'react-native';
import SdkTopBar from './components/commons/SdkTopBar';
import ActionSheet from './components/commons/CustomActionSheet';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import DashboardScreen from './screens/DashboardScreen';
import { BehaviorResult } from '@fip360/widget-behavior-react-native';

type Screen = 'login' | 'home' | 'dashboard';

const App = () => {
  const [actionSheet, setActionSheet] = useState<boolean>(false);
  const [darkMode, setDarkMode]       = useState<boolean>(false);
  const [screen, setScreen]           = useState<Screen>('login');
  const [user, setUser]               = useState<string>('');
  const [session, setSession]         = useState<string>('');

  const actionItems = [
    {
      id: 1,
      label: 'Theme Mode',
      onPress: () => {},
    },
  ];

  LogBox.ignoreLogs(['new NativeEventEmitter']);
  LogBox.ignoreAllLogs();

  const backgroundStyle = { backgroundColor: darkMode ? '#000000' : '#ffffff' };

  useEffect(() => 
  {
    const colorScheme = Appearance.getColorScheme();
    setDarkMode(colorScheme === 'dark');

    const eventsEmitter = new NativeEventEmitter(NativeModules.WgtBehavior);
    const eventsListener = eventsEmitter.addListener(
      'behavior.events.listener',
      (res: BehaviorResult) => console.log('WGT_BEHAVIOR_EVENTS', res),
    );

    return () => {
      eventsListener.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={[{ flex: 1 }, backgroundStyle]}>
        <SdkTopBar onPress={() => setActionSheet(true)} />

        <Modal
          transparent={true}
          visible={actionSheet}
          style={[{ margin: 0, justifyContent: 'flex-end' }]}
        >
          <ActionSheet
            actionItems={actionItems}
            onCancel={() => setActionSheet(false)}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
        </Modal>

        {screen === 'login' && (
          <LoginScreen
            darkMode={darkMode}
            setSession={setSession}
            session={session}
            signedInUser={user}
            onLogin={(nextUser) => {
              setUser(nextUser);
              setScreen('home');
            }}
          />
        )}

        {screen === 'home' && (
          <HomeScreen
            darkMode={darkMode}
            user={user}
            onUserChange={setUser}
            onGoToDashboard={() => setScreen('dashboard')}
            onLogout={() => setScreen('login')}
          />
        )}

        {screen === 'dashboard' && (
          <DashboardScreen
            darkMode={darkMode}
            user={user}
            onUserChange={setUser}
            onLogout={() => setScreen('login')}
            onGoToHome={() => setScreen('home')}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default App;
