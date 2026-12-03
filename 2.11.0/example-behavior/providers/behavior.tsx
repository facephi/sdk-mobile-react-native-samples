import {
  BehaviorConfiguration,
  BehaviorResult,
  clearSessionData,
  initialize,
  setAutoLogoutAction,
  setPosition,
  setSessionId,
  setUserId,
  WgtFinishStatus,
} from '@fip360/widget-behavior-react-native';
import { Platform } from 'react-native';
import { LICENSE_APIKEY_ANDROID, LICENSE_APIKEY_IOS } from '../constants';
import { getSessionId, getUUID } from '../apiRest';

export type BehaviorUi = {
  clearError: () => void;
  reportError: (message: string) => void;
};

const INITIALIZE_TIMEOUT_MS = 10000;

export function behaviorErrorMessage(result: BehaviorResult): string {
  return result.errorMessage || result.errorType?.replace(/_/g, ' ') || 'Unknown error';
}

function withTimeout(promise: Promise<BehaviorResult>, ms: number): Promise<BehaviorResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<BehaviorResult>((resolve) => {
    timer = setTimeout(() => {
      resolve({
        finishStatus: WgtFinishStatus.Error,
        finishStatusDescription: 'STATUS_ERROR',
        errorType: 'TIMEOUT',
        errorMessage: `initialize timeout after ${ms / 1000}s`,
      });
    }, ms);
  });

  return Promise.race([promise, timeout]).finally(() => {
    if (timer) {
      clearTimeout(timer);
    }
  });
}

export const launchInitialize = async (ui: BehaviorUi,setSession: (sessionId: string) => void) => 
{
  console.log('Starting launchInitialize...');
  ui.clearError();

  try 
  {
    const config: BehaviorConfiguration = {
      licenseKey: Platform.OS === 'ios' ? LICENSE_APIKEY_IOS : LICENSE_APIKEY_ANDROID,
      enableSupportLogs: true,
    };
    const result = await withTimeout(initialize(config), INITIALIZE_TIMEOUT_MS);
    console.log('initialize result', result);

    if (result.finishStatus === WgtFinishStatus.Ok) {
      await launchSetSessionId(ui, setSession);
      await launchSetAutoLogoutAction();
      await launchSetPosition(ui, 'Login');
    } else if (result.finishStatus === WgtFinishStatus.Error) {
      ui.reportError(behaviorErrorMessage(result));
    }
  } catch (error) {
    console.log('Error initialize', error);
    ui.reportError(String(error));
  } finally {
    console.log('End initialize...');
  }
};

export const launchClearSession = async (
  setSession: (sessionId: string) => void,
) => {
  console.log('Starting launchClearSession...');
  try {
    const result = await clearSessionData();
    console.log('clearSessionData result', result);
    setSession('');
  } catch (error) {
    console.log('Error launchClearSession', error);
  } finally {
    console.log('End launchClearSession...');
  }
};

export const launchSetAutoLogoutAction = async () => {
  try {
    const result = await setAutoLogoutAction();
    console.log('setAutoLogoutAction result', result);
  } catch (error) {
    console.log('Error setAutoLogoutAction', error);
  }
};

export const launchSetSessionId = async (ui: BehaviorUi,setSession: (sessionId: string) => void) => 
{
  console.log('Starting launchSetSessionId...');
  ui.clearError();

  const res = await getSessionId('/api/init', {});
  console.log('getSessionId apiRest', res);
  const sessionId = res?.sessionId ? res.sessionId : getUUID();

  try {
    const result = await setSessionId(sessionId);
    console.log('setSessionId result', result);

    if (result.finishStatus === WgtFinishStatus.Ok) {
      setSession(sessionId);
    } else if (result.finishStatus === WgtFinishStatus.Error) {
      ui.reportError(behaviorErrorMessage(result));
    }
  } catch (error) {
    console.log('Error setSessionId', error);
    ui.reportError(String(error));
  } finally {
    console.log('End setSessionId...');
  }
};

export const launchSetUserId = async (ui: BehaviorUi, user: string): Promise<boolean> => {
  console.log('Starting launchSetUserId...');
  ui.clearError();

  try {
    const result = await setUserId(user);
    console.log('setUserId result', result);

    if (result.finishStatus === WgtFinishStatus.Ok) {
      return true;
    }
    if (result.finishStatus === WgtFinishStatus.Error) {
      ui.reportError(behaviorErrorMessage(result));
    }
    return false;
  } catch (error) {
    console.log('Error setUserId', error);
    ui.reportError(String(error));
    return false;
  } finally {
    console.log('End setUserId...');
  }
};

export const launchSetPosition = async (ui: BehaviorUi, position: string) => {
  console.log('Starting launchSetPosition...');
  ui.clearError();

  try {
    const result = await setPosition(position);
    console.log('setPosition result', result);

    if (result.finishStatus === WgtFinishStatus.Error) {
      ui.reportError(behaviorErrorMessage(result));
    }
  } catch (error) {
    console.log('Error setPosition', error);
    ui.reportError(String(error));
  } finally {
    console.log('End setPosition...');
  }
};
