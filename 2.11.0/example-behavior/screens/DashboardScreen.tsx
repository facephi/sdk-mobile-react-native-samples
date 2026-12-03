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
  onLogout: () => void;
  onGoToHome: () => void;
};

const DashboardScreen = ({
  darkMode,
  user,
  onUserChange,
  onLogout,
  onGoToHome,
}: Props) => {
  const [message, setMessage] = useState('');
  const [showError, setShowError] = useState(false);

  const ui: BehaviorUi = {
    clearError: () => setShowError(false),
    reportError: (nextMessage: string) => {
      setMessage(nextMessage);
      setShowError(true);
    },
  };

  const goToHome = async () => {
    await launchSetPosition(ui, 'Home');
    onGoToHome();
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
          Dashboard
        </Text>
        <Text style={[styles.subtitle, { color: getSubtitleColor(darkMode) }]}>
          Signed in as {user}
        </Text>

        <SdkWarning stateResult={[showError, message, 'red']} />

        <View style={styles.actions}>
          <SdkButton onPress={goToHome} text="Go to Home" />
          <SdkButton onPress={handleLogout} text="Logout" />
        </View>
      </View>
    </ScrollView>
  );
};

export default DashboardScreen;
