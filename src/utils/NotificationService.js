import { Alert, Linking, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { PERMISSIONS, request, check, RESULTS } from 'react-native-permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setNotificationStatus, addNotification } from '../store/notificationSlice';

// Request notification permission
export const requestNotificationPermission = async () => {
  const permission = Platform.OS === 'android'
    ? PERMISSIONS.ANDROID.POST_NOTIFICATIONS
    : PERMISSIONS.IOS.NOTIFICATIONS;
  return await request(permission);
};

// Check notification permission
export const checkNotificationPermission = async () => {
  const permission = Platform.OS === 'android'
    ? PERMISSIONS.ANDROID.POST_NOTIFICATIONS
    : PERMISSIONS.IOS.NOTIFICATIONS;
  return await check(permission);
};

// Request location permission
export const requestLocationPermission = async () => {
  const locationPermission = Platform.OS === 'android'
    ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
    : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
  return await request(locationPermission);
};

// Check location permission
export const checkLocationPermission = async () => {
  const locationPermission = Platform.OS === 'android'
    ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
    : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
  return await check(locationPermission);
};

// Open app settings
export const openSettings = () => {
  Linking.openSettings();
};

// Combined permission request function
export const requestPermissions = async () => {
  if (Platform.OS === 'ios') {
    const authStatus = await messaging().requestPermission();
    return authStatus;
  }
  return true;
};

// Handle notifications with actions
export const handleNotification = (remoteMessage, setNotifications, setnotifyStatus, navigation) => {
  const action = remoteMessage?.data?.action;
  if (action) {
    handleAction(action, remoteMessage, navigation);
  } else {
    setNotifications(prevNotifications => {
      const newNotifications = [...prevNotifications, remoteMessage];
      setnotifyStatus(true);
      return newNotifications;
    });
  }
};

const handleAction = (action, remoteMessage, navigation) => {
  switch (action) {
    case 'reply':
      console.log('User chose to reply to the message:', remoteMessage);
      break;
    case 'mark_as_read':
      console.log('User chose to mark the message as read:', remoteMessage);
      break;
    default:
      console.log('Unknown action:', action);
      break;
  }
};

// Setup notification handlers
export const setupNotificationHandlers = (store) => {
  if (!store) {
    console.error('Store is not provided to setupNotificationHandlers');
    return () => {};
  }

  // Handle foreground messages
  const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
    console.log('Received foreground messagee:', JSON.stringify(remoteMessage));
    
    try {
      store.dispatch(setNotificationStatus(true));
      store.dispatch(addNotification(remoteMessage));
    } catch (error) {
      console.error('Error dispatching notification:', error);
    }
  });

  // Handle background messages
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Received background message:', remoteMessage);
    try {
      store.dispatch(setNotificationStatus(true));
      store.dispatch(addNotification(remoteMessage));
    } catch (error) {
      console.error('Error dispatching notification:', error);
    }
  });

  return unsubscribeForeground;
};

export const getFCMToken = async () => {
  try {
    await messaging().registerDeviceForRemoteMessages();
    const token = await messaging().getToken();
    await AsyncStorage.setItem('fcmToken', token);
    console.log(token, 'fcm token');
    return token;
  } catch (e) {
    console.log(e);
    return null;
  }
};
