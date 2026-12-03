import React, { useState } from 'react';
import { Text, View, ScrollView } from 'react-native';
import SdkButton from '../components/commons/SdkButton';
import SdkWarning from '../components/commons/SdkWarning';
import { BehaviorUi, launchSetPosition } from '../providers/behavior';
import { styles, getTitleColor, getSubtitleColor } from '../styles';

type Props = {
  darkMode: boolean;
  user: string;
  onUserChange: (user: string) => void;
  onGoToDashboard: () => void;
  onLogout: () => void;
};

const HomeScreen = ({ darkMode, user, onUserChange, onGoToDashboard, onLogout }: Props) => {
  const [message, setMessage] = useState('');
  const [showError, setShowError] = useState(false);

  const ui: BehaviorUi = {
    clearError: () => setShowError(false),
    reportError: (nextMessage: string) => {
      setMessage(nextMessage);
      setShowError(true);
    },
  };

  const goToDashboard = async () => {
    await launchSetPosition(ui, 'Dashboard');
    onGoToDashboard();
  };

  const handleLogout = async () => {
    onUserChange('');
    await launchSetPosition(ui, 'Login');
    onLogout();
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: getTitleColor(darkMode) }]}>
          Home
        </Text>
        <Text style={[styles.subtitle, { color: getSubtitleColor(darkMode) }]}>
          Welcome, {user}
        </Text>

        <SdkWarning stateResult={[showError, message, 'red']} />

        <View style={styles.actions}>
          <SdkButton onPress={goToDashboard} text="Go to Dashboard" />
          <SdkButton onPress={handleLogout} text="Logout" />
        </View>
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
