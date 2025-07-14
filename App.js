import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { StatusBar, Platform, Alert } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNav from './src/navigation/AppNav';
import { store } from './src/store/store';
import "./ignoreWarnings";
import OfflineNotice from './src/utils/OfflineNotice'
import Toast from 'react-native-toast-message';
import messaging from '@react-native-firebase/messaging';
import { PERMISSIONS, request } from 'react-native-permissions';
// import SplashScreen from 'react-native-splash-screen';
import { requestPermissions, setupNotificationHandlers } from './src/utils/NotificationService';
import { navigate } from './src/navigation/NavigationService';

function App() {
  useEffect(() => {
    setTimeout(() => {
      // SplashScreen.hide();
    }, 3000);
  }, []);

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

  useEffect(() => {
    if (Platform.OS == 'android') {
      requestLocationPermission();
    }
  }, []);

  useEffect(() => {
    const setupNotifications = async () => {
      if (Platform.OS === 'ios') {
        await requestUserPermission();
      }

      try {
        // Request permissions and set up notifications
        await requestPermissions();
        const unsubscribeForeground = setupNotificationHandlers(store);

        // Handle foreground messages
        messaging().onMessage(async remoteMessage => {
          console.log('Received foreground messagee:', remoteMessage);
          Alert.alert(
            remoteMessage.notification.title,
            remoteMessage.notification.body,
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
          console.log(remoteMessage?.data?.screen, 'rrrrrrrrrrrrr');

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
          console.log(remoteMessage?.data?.screen, 'rrrrrrrrrrrrr');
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

    setupNotifications();
  }, []);

  async function requestUserPermission() {
    const authorizationStatus = await messaging().requestPermission();
    if (authorizationStatus) {
      console.log('Permission status:', authorizationStatus);
    }
  }

  return (
    <Provider store={store}>
      <StatusBar backgroundColor="#339999" />
      <OfflineNotice />
      <AuthProvider>
        <AppNav />
      </AuthProvider>
      <Toast />
    </Provider>
  );
}

export default App;