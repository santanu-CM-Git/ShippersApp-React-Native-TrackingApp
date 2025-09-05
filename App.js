import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { StatusBar, Platform, Alert, PermissionsAndroid } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNav from './src/navigation/AppNav';
import { store } from './src/store/store';
import "./ignoreWarnings";
import OfflineNotice from './src/utils/OfflineNotice'
import Toast from 'react-native-toast-message';
import messaging from '@react-native-firebase/messaging';
import { PERMISSIONS, request } from 'react-native-permissions';
import SplashScreen from 'react-native-splash-screen';
import { requestPermissions, setupNotificationHandlers } from './src/utils/NotificationService';
import { navigate } from './src/navigation/NavigationService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function App() {
  const [permissionsRequested, setPermissionsRequested] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      SplashScreen.hide();
      // Request notification permission after splash screen hides
      if (!permissionsRequested) {
        requestNotificationPermissionOnLaunch();
        setPermissionsRequested(true);
      }
    }, 3000);
  }, [permissionsRequested]);

  const requestLocationPermission = async () => {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      });
      const granted = await request(permission);
      if (granted === 'granted') {
        console.log('Location permission granted');
      } else {
        console.log('Location permission denied');
      }
    } catch (error) {
      console.error('Failed to request location permission:', error);
    }
  };

  const requestNotificationPermissionOnLaunch = async () => {
    try {
      // Check if permission was already requested before
      const hasAskedBefore = await AsyncStorage.getItem('notification_permission_asked');

      if (!hasAskedBefore) {
        // Show custom alert first
        Alert.alert(
          'Enable Notifications',
          'Allow notifications to stay updated with your order status and important updates.',
          [
            {
              text: 'Not Now',
              onPress: async () => {
                await AsyncStorage.setItem('notification_permission_asked', 'true');
                console.log('User declined notification permission');
                // Still setup notifications in case user changes mind later
                setupNotifications();
              },
              style: 'cancel',
            },
            {
              text: 'Allow',
              onPress: async () => {
                await AsyncStorage.setItem('notification_permission_asked', 'true');
                await requestUserPermission();
                setupNotifications();
              },
            },
          ],
          { cancelable: false }
        );
      } else {
        // If user has been asked before, just setup notifications
        await requestUserPermission();
        setupNotifications();
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      // Fallback: setup notifications anyway
      setupNotifications();
    }
  };

  useEffect(() => {
    if (Platform.OS == 'android') {
      requestLocationPermission();
    }
  }, []);

  const setupNotifications = async () => {
    try {
      // Request permissions and set up notifications
      await requestPermissions();
      const unsubscribeForeground = setupNotificationHandlers(store);

      // Handle foreground messages
      messaging().onMessage(async remoteMessage => {
        console.log('Received foreground messagee:', remoteMessage);
        Alert.alert(
          remoteMessage.notification?.title || 'Notification',
          remoteMessage.notification?.body || 'You have a new notification',
          [
            {
              text: 'OK',
              onPress: () => {
                if (remoteMessage?.data?.screen === 'ForFirstPayment') {
                  navigate('Orders', {
                    screen: 'OrderScreen',
                    params: { pageFrom: "AcceptedShipping" }
                  });
                } else if (remoteMessage?.data?.screen === 'ForSecondPayment') {
                  navigate('Orders', {
                    screen: 'OrderScreen',
                    params: { pageFrom: "ScheduledShipping" }
                  });
                }
              }
            }
          ]
        );
      });

      // Handle notification when the app is opened from a background state
      messaging().onNotificationOpenedApp(remoteMessage => {
        console.log(remoteMessage?.data?.screen, 'notification opened app');

        if (remoteMessage?.data?.screen === 'ForFirstPayment') {
          navigate('Orders', {
            screen: 'OrderScreen',
            params: { pageFrom: "AcceptedShipping" }
          });
        } else if (remoteMessage?.data?.screen === 'ForSecondPayment') {
          navigate('Orders', {
            screen: 'OrderScreen',
            params: { pageFrom: "ScheduledShipping" }
          });
        }
      });

      // Handle notification when the app is opened from a quit state
      messaging().getInitialNotification().then(remoteMessage => {
        console.log(remoteMessage?.data?.screen, 'initial notification');
        if (remoteMessage?.data?.screen === 'ForFirstPayment') {
          navigate('Orders', {
            screen: 'OrderScreen',
            params: { pageFrom: "AcceptedShipping" }
          });
        } else if (remoteMessage?.data?.screen === 'ForSecondPayment') {
          navigate('Orders', {
            screen: 'OrderScreen',
            params: { pageFrom: "ScheduledShipping" }
          });
        }
      });

      return () => {
        if (unsubscribeForeground) unsubscribeForeground();
      };
    } catch (error) {
      console.error('Error setting up notifications:', error);
    }
  };

  async function requestUserPermission() {
    try {
      if (Platform.OS === 'ios') {
        const authorizationStatus = await messaging().requestPermission({
          alert: true,
          announcement: false,
          badge: true,
          carPlay: false,
          provisional: false,
          sound: true,
        });

        if (authorizationStatus === messaging.AuthorizationStatus.AUTHORIZED) {
          console.log('iOS notification permission granted');
        } else if (authorizationStatus === messaging.AuthorizationStatus.PROVISIONAL) {
          console.log('iOS notification permission provisional');
        } else {
          console.log('iOS notification permission denied');
        }
      } else if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          try {
            const granted = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
              {
                title: 'Notification Permission',
                message: 'This app needs permission to send you notifications about your orders and updates.',
                buttonPositive: 'Allow',
                buttonNegative: 'Deny',
              }
            );

            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
              console.log('Android notification permission granted');
            } else {
              console.log('Android notification permission denied');
            }
          } catch (err) {
            console.warn('Notification permission error:', err);
          }
        } else {
          // For Android versions below 33, no explicit permission needed
          console.log('Android version below 33, no explicit permission needed');
        }
      }
    } catch (error) {
      console.error('Error in requestUserPermission:', error);
    }
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar backgroundColor="#339999" />
        <OfflineNotice />
        <AuthProvider>
          <AppNav />
        </AuthProvider>
        <Toast />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;