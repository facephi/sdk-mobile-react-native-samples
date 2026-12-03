import React, { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View, ScrollView } from 'react-native';
import { handleTypingEvent } from '@fip360/widget-behavior-react-native';
import SdkButton from '../components/commons/SdkButton';
import SdkWarning from '../components/commons/SdkWarning';
import {
  BehaviorUi,
  launchClearSession,
  launchInitialize,
  launchSetPosition,
  launchSetUserId,
} from '../providers/behavior';
import {
  styles,
  getTitleColor,
  getSubtitleColor,
  getPlaceholderColor,
  getInputThemeStyle,
} from '../styles';

type Props = {
  darkMode: boolean;
  setSession: React.Dispatch<React.SetStateAction<string>>;
  session: string;
  signedInUser: string;
  onLogin: (userId: string) => void;
};

const LoginScreen = ({ darkMode, setSession, session, signedInUser, onLogin }: Props) => {
  const [user, setUser] = useState<string>('');
  const [localError, setLocalError] = useState<string>('');
  const [message, setMessage] = useState('');
  const [showError, setShowError] = useState(false);

  const userField = useMemo(() => handleTypingEvent('user', setUser), []);

  const ui: BehaviorUi = {
    clearError: () => setShowError(false),
    reportError: (nextMessage: string) => {
      setMessage(nextMessage);
      setShowError(true);
    },
  };

  useEffect(() => {
    if (!session) {
      launchInitialize(ui, setSession);
    }
    // Igual que ngOnInit: solo al entrar en Login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => 
  {
    if (!user.trim()) {
      setLocalError('User is required');
      return;
    }

    setLocalError('');
    const value = user.trim();
    const accepted = await launchSetUserId(ui, value);
    await launchSetPosition(ui, 'Home');
    onLogin(accepted ? value : signedInUser);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: getTitleColor(darkMode) }]}>
          Sign in
        </Text>
        <Text style={[styles.subtitle, { color: getSubtitleColor(darkMode) }]}>
          Behavior 360 sample
        </Text>

        <SdkWarning
          stateResult={[
            showError || !!localError,
            localError || message,
            'red',
          ]}
        />

        <TextInput
          style={[styles.input, getInputThemeStyle(darkMode)]}
          value={user}
          placeholder="User"
          placeholderTextColor={getPlaceholderColor(darkMode)}
          autoCapitalize="none"
          keyboardType="default"
          autoCorrect={false}
          {...userField.textInputProps}
        />

        {session !== '' && <SdkButton onPress={handleSubmit} text="Login" />}
        {session === '' && (
          <SdkButton
            onPress={() => launchInitialize(ui, setSession)}
            text="Initialize"
          />
        )}
        {session !== '' && (
          <SdkButton onPress={() => launchClearSession(setSession)} text="Clear Session" />
        )}
      </View>
    </ScrollView>
  );
};

export default LoginScreen;
