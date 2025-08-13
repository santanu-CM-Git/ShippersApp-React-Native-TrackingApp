import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Text, Image, View, Platform } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationScreen from '../screens/NotificationScreen';
import OrderScreen from '../screens/OrderScreen';

import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome5';
import Feather from 'react-native-vector-icons/Feather';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import BatchDetails from '../screens/BatchDetails';
import LocationConfirmation from '../screens/LocationConfirmation';
import ItemVerifiedScreen from '../screens/ItemVerifiedScreen';
import MapForAllPickup from '../screens/DriverLocation';
import NewOrderScreen from '../screens/NewOrderScreen';
import ReviewScreen from '../screens/ReviewScreen';
import TermsScreen from '../screens/TermsScreen';
import OrderSummary from '../screens/OrderSummary';
import AddShippingDetails from '../screens/AddShippingDetails';
import LoadStatus from '../screens/LoadStatus';
import ScheduledPickUp from '../screens/ScheduledPickUp';
import DriverScreen from '../screens/DriverScreen';
import { driverFillImg, driverNotFillImg, homeFillImg, homeNotFillImg, profileFillImg, profileNotFillImg, shippingFillImg, shippingNotFillImg } from '../utils/Images';
import PaystackPayment from '../screens/PaystackPayment';
import ShipmentTracking from '../screens/ShipmentTracking';
import LiveTracking from '../screens/LiveTracking';
import DecliendShipment from '../screens/DecliendShipment';
import { useFocusEffect } from '@react-navigation/native';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const HomeStack = ({  }) => {
  const navigation = useNavigation();
  useFocusEffect(
    React.useCallback(() => {
      // Reset to the initial screen (TherapistList) whenever the tab is focused
      navigation.navigate('Home');
    }, [navigation])
  );
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Notification"
        component={NotificationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="NewOrderScreen"
        component={NewOrderScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='OrderSummary'
        component={OrderSummary}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='AddShippingDetails'
        component={AddShippingDetails}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='LoadStatus'
        component={LoadStatus}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='ScheduledPickUp'
        component={ScheduledPickUp}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='ShipmentTracking'
        component={ShipmentTracking}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='LiveTracking'
        component={LiveTracking}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='PaystackPayment'
        component={PaystackPayment}
        options={{ headerShown: false }}
      />
       <Stack.Screen
        name='OrderScreen'
        component={OrderScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='DecliendShipment'
        component={DecliendShipment}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const OrderStack = ({  }) => {
  const navigation = useNavigation();
  useFocusEffect(
    React.useCallback(() => {
      // Reset to the initial screen (TherapistList) whenever the tab is focused
      navigation.navigate('OrderScreen');
    }, [navigation])
  );
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="OrderScreen"
        component={OrderScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BatchDetails"
        component={BatchDetails}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LocationConfirmation"
        component={LocationConfirmation}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='ItemVerifiedScreen'
        component={ItemVerifiedScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='OrderSummary'
        component={OrderSummary}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='MapForAllPickup'
        component={MapForAllPickup}
        options={{ headerShown: false }}
      />
     
    </Stack.Navigator>
  )

};

const DriverStack = () => {

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="DriverScreen"
        component={DriverScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  )
}

const ProfileStack = ({  }) => {
  const navigation = useNavigation();
  useFocusEffect(
    React.useCallback(() => {
      // Reset to the initial screen (TherapistList) whenever the tab is focused
      navigation.navigate('ProfileScreen');
    }, [navigation])
  );
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ReviewScreen"
        component={ReviewScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TermsScreen"
        component={TermsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  )

};

const TabNavigator = () => {
  const cartProducts = useSelector(state => state.cart)
  console.log(cartProducts)
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarInactiveTintColor: '#CACCCE',
        tabBarActiveTintColor: '#339999',
        tabBarStyle: {
          height: 100,
        },
      }}>
      <Tab.Screen
        name="HOME"
        component={HomeStack}
        options={({ route }) => ({
          tabBarStyle: {
            display: getTabBarVisibility(route),
            backgroundColor: '#FFFFFF',
            width: responsiveWidth(80),
            height: responsiveHeight(8),
            alignSelf: 'center',
            marginTop: -responsiveHeight(10),
            borderRadius: 30,
            marginBottom: 20,
            borderWidth: 1,
            borderColor: '#CACCCE'
          },
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center', }}>
              <Image source={focused ? homeFillImg : homeNotFillImg} style={{ width: responsiveWidth(6), height: responsiveHeight(4) }} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ color, fontSize: responsiveFontSize(1.2), marginBottom: Platform.OS === 'ios' ? -responsiveHeight(2) : 5 }}>Home</Text>
          ),
        })}
      />
      <Tab.Screen
        name="Orders"
        component={OrderStack}
        options={({ route }) => ({
          tabBarStyle: {
            display: getTabBarVisibility(route),
            backgroundColor: '#FFFFFF',
            width: responsiveWidth(80),
            height: responsiveHeight(8),
            alignSelf: 'center',
            marginTop: -responsiveHeight(10),
            borderRadius: 30,
            marginBottom: 20,
            borderWidth: 1,
            borderColor: '#CACCCE'
          },
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center', }}>
              <Image source={focused ? shippingFillImg : shippingNotFillImg} style={{ width: responsiveWidth(6), height: responsiveHeight(4) }} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ color, fontSize: responsiveFontSize(1.2), marginBottom: Platform.OS === 'ios' ? -responsiveHeight(2) : 5 }}>Shipping</Text>
          ),
        })}
      />
      {/* <Tab.Screen
        name="Drivers"
        component={DriverStack}
        options={({ route }) => ({
          tabBarStyle: {
            display: getTabBarVisibility(route),
            backgroundColor: '#FFFFFF',
            width: responsiveWidth(80),
            height: responsiveHeight(8),
            alignSelf: 'center',
            marginTop: -responsiveHeight(10),
            borderRadius: 30,
            marginBottom: 20,
            borderWidth: 1,
            borderColor: '#CACCCE'
          },
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center', }}>
              <Image source={focused ? driverFillImg : driverNotFillImg} style={{ width: responsiveWidth(8), height: responsiveHeight(4) }} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ color, fontSize: responsiveFontSize(1.2), marginBottom: 5 }}>Drivers</Text>
          ),
        })}
      /> */}
      <Tab.Screen
        name="PROFILE"
        component={ProfileStack}
        options={({ route }) => ({
          tabBarStyle: {
            display: getTabBarVisibility(route),
            backgroundColor: '#FFFFFF',
            width: responsiveWidth(80),
            height: responsiveHeight(8),
            alignSelf: 'center',
            marginTop: -responsiveHeight(10),
            borderRadius: 30,
            marginBottom: 20,
            borderWidth: 1,
            borderColor: '#CACCCE'
          },
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center', justifyContent: 'center', }}>
              <Image source={focused ? profileFillImg : profileNotFillImg} style={{ width: responsiveWidth(8), height: responsiveHeight(4) }} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ color, fontSize: responsiveFontSize(1.2), marginBottom: Platform.OS === 'ios' ? -responsiveHeight(2) : 5 }}>Profile</Text>
          ),
        })}
      />
    </Tab.Navigator>
  );
};

const getTabBarVisibility = route => {
  // console.log(route);
  const routeName = getFocusedRouteNameFromRoute(route) ?? 'Feed';
  console.log(routeName);

  if (routeName == 'MapForAllPickup') {
    return 'none';
  } else if (routeName == 'BatchDetails') {
    return 'none';
  } else if (routeName == 'NewOrderScreen') {
    return 'none';
  } else if (routeName == 'ContactInformation') {
    return 'none';
  } else if (routeName == 'BankInformation') {
    return 'none';
  } else if (routeName == 'EditDocuments') {
    return 'none';
  } else if (routeName == 'ReviewScreen') {
    return 'none';
  } else if (routeName == 'TermsScreen') {
    return 'none';
  } else if (routeName == 'OrderSummary') {
    return 'none';
  } else if (routeName == 'AddShippingDetails') {
    return 'none';
  } else if (routeName == 'ScheduledPickUp') {
    return 'none';
  } else if (routeName == 'LoadStatus') {
    return 'none';
  } else if (routeName == 'LiveTracking') {
    return 'none';
  } else {
    return 'flex';
  }

};

export default TabNavigator;
