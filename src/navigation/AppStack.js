import React from 'react';
import { Image } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { homeImg, contactImg, helpImg, bankDetailsImg, documentImg, capacityImg, reviewImg, earningImg, acceptedOrderImg, completedOrderImg, availabilityImg, driverFillImg, scheduleImg, supportImg, termsImg } from '../utils/Images';
import CustomDrawer from '../components/CustomDrawer';

import Ionicons from 'react-native-vector-icons/Ionicons';

import FaqScreen from '../screens/FaqScreen';

import TabNavigator from './TabNavigator';
import TermsScreen from '../screens/TermsScreen';
import ReviewScreen from '../screens/ReviewScreen';
import MapForAllPickup from '../screens/DriverLocation';
import NewOrderScreen from '../screens/NewOrderScreen';
import OrderSummary from '../screens/OrderSummary';
import NoNotification from '../screens/NoNotification';
import Report from '../screens/Report';
import DriverLocation from '../screens/DriverLocation';
import ScheduledPickUp from '../screens/ScheduledPickUp';
import OrderScreen from '../screens/OrderScreen';
import AllAvailableDriver from '../screens/AllAvailableDriver';
import MapForAllDrivers from '../screens/MapForAllDrivers';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const DriversStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AllAvailableDriver"
        component={AllAvailableDriver}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MapForAllDrivers"
        component={MapForAllDrivers}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const AuthStack = () => {
  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveBackgroundColor: '#EEFFFF',
        drawerActiveTintColor: '#333',
        drawerInactiveTintColor: '#949494',
        drawerLabelStyle: {
          marginLeft: 0,
          fontFamily: 'Outfit-Medium',
          fontSize: 15,
        },
        drawerStyle: {
          borderTopRightRadius: 0,
          borderBottomRightRadius: 0,
        },
        //swipeEdgeWidth: 0, //for off the drawer swipe
      }}>
      <Drawer.Screen
        name="Home"
        component={TabNavigator}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="home-outline" size={22} color={color} />
            <Image source={homeImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      />
      {/* <Drawer.Screen
        name="Driver Location"
        component={DriverLocation}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={driverFillImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      /> */}
      {/* <Drawer.Screen
        name="Scheduled Pick Up"
        component={ScheduledPickUp}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={scheduleImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      /> */}
      {/* <Drawer.Screen
        name="Completed Shipping"
        component={OrderScreen}
        initialParams={{ pageFrom: 'completedShipping' }}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={completedOrderImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      /> */}
      <Drawer.Screen
        name="Available Drivers"
        component={DriversStack}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={driverFillImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Reviews"
        component={ReviewScreen}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={reviewImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Help & Support"
        component={FaqScreen}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={supportImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Term of service"
        component={TermsScreen}
        options={{
          drawerIcon: ({ color }) => (
            // <Ionicons name="settings-outline" size={22} color={color} />
            <Image source={termsImg} style={{ width: 25, height: 25 }} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

export default AuthStack;
