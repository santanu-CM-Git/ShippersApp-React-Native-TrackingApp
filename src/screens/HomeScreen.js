import React, { useContext, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  FlatList,
  StyleSheet,
  Alert,
  RefreshControl,
  Platform
} from 'react-native';
import Modal from "react-native-modal";
import { AuthContext } from '../context/AuthContext';
import { getProducts } from '../store/productSlice'
import Icon from 'react-native-vector-icons/Entypo';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import moment from 'moment';
import CustomButton from '../components/CustomButton'
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { add } from '../store/cartSlice';
import { allUserImg, chatImg, chatImgRed, completedShippingImg, declinedShippingImg, documentImg, infoImg, loadInTransitImg, requestImg, scheduledPickUpImg, userPhoto } from '../utils/Images';
import Loader from '../utils/Loader';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import CustomHeader from '../components/CustomHeader';
import Carousel from 'react-native-snap-carousel';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from '@env'
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import messaging from '@react-native-firebase/messaging';
import LocationServicesDialogBox from "react-native-android-location-services-dialog-box";
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';

const data = [
  { label: 'Today', value: '1' },
  { label: 'Date Wise', value: '2' },
];

export default function HomeScreen({  }) {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { data: products, status } = useSelector(state => state.products)
  const { notificationStatus } = useSelector(state => state.notifications)
  const { logout } = useContext(AuthContext)
  const [isLoading, setIsLoading] = useState(true)
  const [value, setValue] = useState('1');
  const [isFocus, setIsFocus] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [startDay, setStartDay] = useState(null);
  const [endDay, setEndDay] = useState(null);
  const [markedDates, setMarkedDates] = useState({});
  const [completed, setCompleted] = useState(0);
  const [accepted, setAccepted] = useState(0);
  const [declined, setDeclined] = useState(0);
  const [rating, setRating] = useState(0);
  const [todayEarning, setTodayearning] = useState(0);
  const [noofDeliverd, setNoofDeliverd] = useState(0)
  const [todaysDate, setTodaysDate] = useState('')
  const [noOfSchedulePickup, setNoOfSchedulePickup] = useState(0)
  const [noOfLoadinTransit, setNoOfLoadinTransit] = useState(0)
  const [noOfCompletedShipping, setNoOfCompletedShipping] = useState(0)
  const [noOfDecliendShipping, setNoOfDeclinedShipping] = useState(0)

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardCounter()
    setRefreshing(false);
  }, []);

  const fetchDashboardCounter = () => {
    AsyncStorage.getItem('userToken', (err, usertoken) => {
      axios.post(`${API_URL}/api/driver/shipper-dashboard-counter`, {}, {
        headers: {
          "Authorization": 'Bearer ' + usertoken,
          "Content-Type": 'application/json'
        },
      })
        .then(res => {
          let userInfo = res.data.response.records;
          console.log(userInfo, 'hgtyuiiii')
          setNoOfSchedulePickup(userInfo?.scheduled)
          setNoOfLoadinTransit(userInfo?.intrasit)
          setNoOfCompletedShipping(userInfo?.complete)
          setNoOfDeclinedShipping(userInfo?.decline)
          setIsLoading(false);
        })
        .catch(e => {
          console.log(`User fetch error ${e}`)
        });
    });
  }

  const formatDate = (date) => {
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    return date.toLocaleDateString('en-US', options);
  };
  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const handleDayPress = (day) => {
    if (startDay && !endDay) {
      const date = {}
      for (const d = moment(startDay); d.isSameOrBefore(day.dateString); d.add(1, 'days')) {
        //console.log(d,'vvvvvvvvvv')
        date[d.format('YYYY-MM-DD')] = {
          marked: true,
          color: 'black',
          textColor: 'white'
        };

        if (d.format('YYYY-MM-DD') === startDay) {
          date[d.format('YYYY-MM-DD')].startingDay = true;
        }
        if (d.format('YYYY-MM-DD') === day.dateString) {
          date[d.format('YYYY-MM-DD')].endingDay = true;
        }
      }

      setMarkedDates(date);
      setEndDay(day.dateString);
    }
    else {
      setStartDay(day.dateString)
      setEndDay(null)
      setMarkedDates({
        [day.dateString]: {
          marked: true,
          color: 'black',
          textColor: 'white',
          startingDay: true,
          endingDay: true
        }
      })
    }

  }

  const fetchData = (getId) => {
    AsyncStorage.getItem('userToken', (err, usertoken) => {
      console.log(usertoken, 'user token')
      const option = {}
      console.log(value, 'bbbbbbbbbbb')
      if (getId == '1') {
        console.log('today')
        const today = new Date();
        const year_today = today.getFullYear();
        const month_today = today.getMonth() + 1; // Months are zero-indexed
        const day_today = today.getDate();
        const formattedDate_for_today = `${year_today}-${month_today < 10 ? '0' + month_today : month_today}-${day_today < 10 ? '0' + day_today : day_today}`;
        console.log(formattedDate_for_today)
        // Get tomorrow's date by adding one day
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const year_tomorrow = tomorrow.getFullYear();
        const month_tomorrow = tomorrow.getMonth() + 1; // Months are zero-indexed
        const day_tomorrow = tomorrow.getDate();
        const formattedDate_for_tomorrow = `${year_tomorrow}-${month_tomorrow < 10 ? '0' + month_tomorrow : month_tomorrow}-${day_tomorrow < 10 ? '0' + day_tomorrow : day_tomorrow}`;
        console.log(formattedDate_for_tomorrow)
        option.to = formattedDate_for_today;
        option.from = formattedDate_for_tomorrow;
      } else {
        if (value == '1') {
          console.log('today')
          const today = new Date();
          const year_today = today.getFullYear();
          const month_today = today.getMonth() + 1; // Months are zero-indexed
          const day_today = today.getDate();
          const formattedDate_for_today = `${year_today}-${month_today < 10 ? '0' + month_today : month_today}-${day_today < 10 ? '0' + day_today : day_today}`;
          console.log(formattedDate_for_today)
          // Get tomorrow's date by adding one day
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          const year_tomorrow = tomorrow.getFullYear();
          const month_tomorrow = tomorrow.getMonth() + 1; // Months are zero-indexed
          const day_tomorrow = tomorrow.getDate();
          const formattedDate_for_tomorrow = `${year_tomorrow}-${month_tomorrow < 10 ? '0' + month_tomorrow : month_tomorrow}-${day_tomorrow < 10 ? '0' + day_tomorrow : day_tomorrow}`;
          console.log(formattedDate_for_tomorrow)
          option.to = formattedDate_for_today;
          option.from = formattedDate_for_tomorrow;
        } else if (value == '2') {
          option.to = startDay;
          option.from = endDay;
        }
      }

      console.log(option)
      axios.post(`${API_URL}/api/driver/order-item-status-count`, option, {
        headers: {
          "Authorization": 'Bearer ' + usertoken,
          "Content-Type": 'application/json'
        },
      })
        .then(res => {
          console.log(JSON.stringify(res.data))
          if (res.data.response.status.code === 200) {
            setCompleted(res.data.response.records.completed)
            setAccepted(res.data.response.records.accepted)
            setDeclined(res.data.response.records.declined)
            setRating(res.data.response.records.total_rating)
            setNoofDeliverd(res.data.response.records.todayCompleted)
            setTodayearning(res.data.response.records.todayEarn)
            const today = new Date();
            const formattedDate = formatDate(today);
            setTodaysDate(formattedDate)
            setIsLoading(false)
          } else {
            Alert.alert('Oops..', "Something went wrong", [
              {
                text: 'Cancel',
                onPress: () => console.log('Cancel Pressed'),
                style: 'cancel',
              },
              { text: 'OK', onPress: () => console.log('OK Pressed') },
            ]);
          }
        })
        .catch(e => {
          setIsLoading(false)
          console.log(`user register error ${e}`)
          console.log(e.response.data)
        });
    });

  }

  const dateRangeSearch = () => {
    console.log(startDay)
    console.log(endDay)
    fetchData()
    toggleModal()
  }
  const fetchProfileDetails = () => { 
    AsyncStorage.getItem('userToken', (err, usertoken) => {
      axios.get(`${API_URL}/api/driver/shipper-me`, {
        headers: {
          "Authorization": 'Bearer ' + usertoken,
          "Content-Type": 'application/json'
        }, 
      })
        .then(res => {
          let userInfo = res.data.response.records.data;
          console.log(userInfo, 'user details')
          if(userInfo.status == 'Inactive'){
            Alert.alert('Inactive', 'Your account is inactive. Please contact support.', [
              { text: 'OK', onPress: () => logout() },
            ]);
          }
        })
        .catch(e => {
          console.log(`User fetch error ${e}`)
        });
    });
  }

  useEffect(() => {
    fetchDashboardCounter()
  }, [])

  useFocusEffect(
    React.useCallback(() => {
      fetchDashboardCounter()
      fetchProfileDetails()
    }, [])
  )

  if (status == 'loading') {
    return (
      <Loader />
    )
  }

  return (
    <SafeAreaView style={styles.Container}>
      <CustomHeader commingFrom={'Home'} onPress={() => navigation.navigate('Notification')} onPressProfile={() => navigation.navigate('Profile')} />
      <ScrollView 
        style={styles.wrapper} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#339999" colors={['#339999']} />
        }>
        {notificationStatus ?
          <View style={styles.warningPopup}>
            <Image source={infoImg} style={[styles.iconImage, { marginRight: responsiveWidth(3) }]} tintColor={'#2F2F2F'} />
            <Text style={styles.warningPopupText}>Shipping Status</Text>
            <TouchableOpacity onPress={() => navigation.navigate('OrderScreen', { pageFrom: "PendingShipping" })}>
              <View style={styles.warningPopupView}>
                <Text style={styles.warningPopupViewText}>View</Text>
              </View>
            </TouchableOpacity>
          </View>
          : <></>}
        
        {/* Hero Section */}
        <LinearGradient
          colors={['#E6F7F7', '#F0FDFD', '#FFFFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.shippingView}
        >
          <View style={styles.shippingContent}>
            <View style={styles.heroHeaderContainer}>
              <View style={styles.iconCircle}>
                <Icon name="box" size={28} color="#339999" />
              </View>
              <Text style={styles.shippingViewHeader}>Ship anything anywhere</Text>
            </View>
            <Text style={styles.shippingViewHeader2}>
              Reliable delivery solutions to get anything you need, wherever it needs to go
            </Text>
            <View style={styles.featuresRow}>
              <View style={[styles.featureItem, { marginRight: responsiveWidth(1.5) }]}>
                <Icon name="check" size={16} color="#339999" />
                <Text style={styles.featureText}>Fast Delivery</Text>
              </View>
              <View style={[styles.featureItem, { marginRight: responsiveWidth(1.5) }]}>
                <Icon name="check" size={16} color="#339999" />
                <Text style={styles.featureText}>Secure</Text>
              </View>
              <View style={[styles.featureItem, { marginRight: 0 }]}>
                <Icon name="check" size={16} color="#339999" />
                <Text style={styles.featureText}>Trackable</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => navigation.navigate('AddShippingDetails')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#339999', '#2D8A8A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.shippingButtonView}
              >
                <Text style={styles.shippingButtonText}>Upload Shipping Details</Text>
                <View style={styles.buttonIconCircle}>
                  <Icon name="arrow-right" size={18} color="#339999" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />
        </LinearGradient>

        {/* Quick Actions Section */}
        <View style={styles.quickActionsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.dashboardHeader}>Quick Actions</Text>
            <View style={styles.headerUnderline} />
          </View>
          
          <View style={styles.cardsGrid}>
            <TouchableOpacity 
              onPress={() => navigation.navigate('OrderScreen', { pageFrom: 'ScheduledShipping' })}
              activeOpacity={0.7}
              style={styles.cardTouchable}
            >
              <View style={[styles.actionCard, styles.scheduledCard]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, styles.scheduledIconBg]}>
                    <Image source={scheduledPickUpImg} style={styles.cardIcon} />
                  </View>
                  <View style={[styles.badgeContainer, styles.scheduledBadge]}>
                    <Text style={styles.badgeText}>{noOfSchedulePickup}</Text>
                  </View>
                </View>
                <Text style={[styles.cardTitle, styles.scheduledText]}>Scheduled Pick Up</Text>
                <Text style={styles.cardSubtitle}>View scheduled shipments</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => navigation.navigate('ShipmentTracking')}
              activeOpacity={0.7}
              style={styles.cardTouchable}
            >
              <View style={[styles.actionCard, styles.transitCard]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, styles.transitIconBg]}>
                    <Image source={loadInTransitImg} style={styles.cardIcon} />
                  </View>
                  <View style={[styles.badgeContainer, styles.transitBadge]}>
                    <Text style={styles.badgeText}>{noOfLoadinTransit}</Text>
                  </View>
                </View>
                <Text style={[styles.cardTitle, styles.transitText]}>Load In Transit</Text>
                <Text style={styles.cardSubtitle}>Track active shipments</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => navigation.navigate('OrderScreen', { pageFrom: 'completedShipping' })}
              activeOpacity={0.7}
              style={styles.cardTouchable}
            >
              <View style={[styles.actionCard, styles.completedCard]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, styles.completedIconBg]}>
                    <Image source={completedShippingImg} style={styles.cardIcon} />
                  </View>
                  <View style={[styles.badgeContainer, styles.completedBadge]}>
                    <Text style={styles.badgeText}>{noOfCompletedShipping}</Text>
                  </View>
                </View>
                <Text style={[styles.cardTitle, styles.completedText]}>Completed Shipping</Text>
                <Text style={styles.cardSubtitle}>View completed orders</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => navigation.navigate('DecliendShipment')}
              activeOpacity={0.7}
              style={styles.cardTouchable}
            >
              <View style={[styles.actionCard, styles.declinedCard]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, styles.declinedIconBg]}>
                    <Image source={declinedShippingImg} style={styles.cardIcon} />
                  </View>
                  <View style={[styles.badgeContainer, styles.declinedBadge]}>
                    <Text style={styles.badgeText}>{noOfDecliendShipping}</Text>
                  </View>
                </View>
                <Text style={[styles.cardTitle, styles.declinedText]}>Declined Shipping</Text>
                <Text style={styles.cardSubtitle}>Review declined orders</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
      <Modal
        isVisible={isModalVisible}
        style={{
          margin: 0, // Add this line to remove the default margin
          justifyContent: 'flex-end',
        }}>
        <View style={{ justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', height: 50, width: 50, borderRadius: 25, position: 'absolute', bottom: '75%', left: '45%', right: '45%' }}>
          <Icon name="cross" size={30} color="#900" onPress={toggleModal} />
        </View>
        <View style={{ height: '70%', backgroundColor: '#fff', position: 'absolute', bottom: 0, width: '100%' }}>
          <View style={{ padding: 20 }}>
            <View style={{ marginBottom: responsiveHeight(3) }}>
              <Text style={{ color: '#444', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2) }}>Select your date</Text>
              <Calendar
                onDayPress={(day) => {
                  handleDayPress(day)
                }}
                //monthFormat={"yyyy MMM"}
                //hideDayNames={false}
                markingType={'period'}
                markedDates={markedDates}
                theme={{
                  selectedDayBackgroundColor: '#339999',
                  selectedDayTextColor: 'white',
                  monthTextColor: '#339999',
                  textMonthFontFamily: 'Outfit-Medium',
                  dayTextColor: 'black',
                  textMonthFontSize: 18,
                  textDayHeaderFontSize: 16,
                  arrowColor: '#2E2E2E',
                  dotColor: 'black'
                }}
                style={{
                  borderWidth: 1,
                  borderColor: '#E3EBF2',
                  borderRadius: 15,
                  height: responsiveHeight(50),
                  marginTop: 20,
                  marginBottom: 10
                }}
              />
              <View style={styles.buttonwrapper2}>
                <CustomButton label={"Ok"} onPress={() => { dateRangeSearch() }} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  Container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop: responsiveHeight(1)
  },
  wrapper: {
    padding: responsiveWidth(5),
  },
  scrollContent: {
    paddingBottom: responsiveHeight(15), // Extra padding to prevent content from going under bottom tab bar
  },
  // Hero Section Styles
  shippingView: {
    borderRadius: 20,
    marginBottom: responsiveHeight(2.5),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(2),
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#339999',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
    borderWidth: 1,
    borderColor: '#D0F0F0',
  },
  shippingContent: {
    flexDirection: 'column',
    zIndex: 2,
  },
  heroHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1.5),
  },
  iconCircle: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
    ...Platform.select({
      ios: {
        shadowColor: '#339999',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  shippingViewHeader: {
    color: '#1A1A1A',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2.4),
    flex: 1,
    lineHeight: responsiveFontSize(3),
  },
  shippingViewHeader2: {
    color: '#4B5563',
    fontFamily: 'Outfit-Regular',
    fontSize: responsiveFontSize(2),
    marginBottom: responsiveHeight(2),
    lineHeight: responsiveFontSize(2.6),
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2.5),
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: responsiveWidth(2.5),
    paddingVertical: responsiveHeight(0.8),
    borderRadius: 20,
    flex: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  featureText: {
    color: '#339999',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(1.6),
    marginLeft: responsiveWidth(1.5),
  },
  shippingButtonView: {
    height: responsiveHeight(6.5),
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    flexDirection: 'row',
    paddingHorizontal: responsiveWidth(5),
    ...Platform.select({
      ios: {
        shadowColor: '#339999',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  shippingButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Outfit-SemiBold',
    fontSize: responsiveFontSize(2.2),
    marginRight: responsiveWidth(2),
  },
  buttonIconCircle: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    borderRadius: responsiveWidth(3.5),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: responsiveWidth(40),
    height: responsiveWidth(40),
    borderRadius: responsiveWidth(20),
    backgroundColor: 'rgba(51, 153, 153, 0.08)',
    top: -responsiveWidth(10),
    right: -responsiveWidth(10),
    zIndex: 1,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(12.5),
    backgroundColor: 'rgba(51, 153, 153, 0.12)',
    bottom: -responsiveWidth(5),
    left: -responsiveWidth(5),
    zIndex: 1,
  },
  // Quick Actions Section
  quickActionsContainer: {
    marginBottom: responsiveHeight(2),
  },
  sectionHeader: {
    marginBottom: responsiveHeight(2.5),
  },
  dashboardHeader: {
    color: '#1A1A1A',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2.6),
    marginBottom: responsiveHeight(0.5),
  },
  headerUnderline: {
    width: responsiveWidth(12),
    height: 3,
    backgroundColor: '#339999',
    borderRadius: 2,
    marginTop: responsiveHeight(0.5),
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardTouchable: {
    width: responsiveWidth(43),
    marginBottom: responsiveHeight(2),
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: responsiveWidth(4),
    minHeight: responsiveHeight(18),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
    borderWidth: 1,
  },
  scheduledCard: {
    borderColor: '#E0F2F2',
    borderLeftWidth: 4,
    borderLeftColor: '#339999',
  },
  transitCard: {
    borderColor: '#FFF4E0',
    borderLeftWidth: 4,
    borderLeftColor: '#FFCB45',
  },
  completedCard: {
    borderColor: '#E0F0FF',
    borderLeftWidth: 4,
    borderLeftColor: '#47709C',
  },
  declinedCard: {
    borderColor: '#FFE5E5',
    borderLeftWidth: 4,
    borderLeftColor: '#EB0000',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: responsiveHeight(1.5),
  },
  iconContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scheduledIconBg: {
    backgroundColor: '#E6F7F7',
  },
  transitIconBg: {
    backgroundColor: '#FFF8E6',
  },
  completedIconBg: {
    backgroundColor: '#E6F0FF',
  },
  declinedIconBg: {
    backgroundColor: '#FFE6E6',
  },
  cardIcon: {
    height: responsiveHeight(5),
    width: responsiveWidth(8),
    resizeMode: 'contain',
  },
  badgeContainer: {
    minWidth: responsiveWidth(12),
    height: responsiveHeight(3.5),
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
  },
  scheduledBadge: {
    backgroundColor: '#339999',
  },
  transitBadge: {
    backgroundColor: '#FFCB45',
  },
  completedBadge: {
    backgroundColor: '#47709C',
  },
  declinedBadge: {
    backgroundColor: '#EB0000',
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(1.8),
  },
  cardTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2),
    marginBottom: responsiveHeight(0.5),
    lineHeight: responsiveFontSize(2.5),
  },
  scheduledText: {
    color: '#339999',
  },
  transitText: {
    color: '#FFCB45',
  },
  completedText: {
    color: '#47709C',
  },
  declinedText: {
    color: '#EB0000',
  },
  cardSubtitle: {
    color: '#9CA3AF',
    fontFamily: 'Outfit-Regular',
    fontSize: responsiveFontSize(1.6),
    lineHeight: responsiveFontSize(2),
  },
  // Legacy styles (keeping for compatibility)
  dropdown: {
    height: responsiveHeight(4),
    borderColor: 'gray',
    borderWidth: 0.7,
    borderRadius: 8,
    paddingHorizontal: 8,
    marginTop: 5
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#2F2F2F'
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#2F2F2F'
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
    color: '#2F2F2F'
  },
  imageStyle: {
    height: responsiveHeight(10),
    width: responsiveWidth(15),
    resizeMode: 'contain',
  },
  earningCardView: {
    height: responsiveHeight(17),
    width: responsiveWidth(89),
    backgroundColor: '#F6F6F6',
    borderRadius: 8,
    flexDirection: 'column',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(15),
    padding: 20
  },
  firstCardView: {
    height: responsiveHeight(17),
    width: responsiveWidth(43),
    backgroundColor: '#F6F6F6',
    borderRadius: 8,
    flexDirection: 'column',
    alignItems: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
  },
  firstCardText: {
    color: '#339999',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2)
  },
  firstCardSubText: {
    color: '#9C9C9C',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(1.5)
  },
  secondCardView: {
    height: responsiveHeight(25),
    width: responsiveWidth(42),
    backgroundColor: '#DEFFED',
    borderRadius: 8,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  secondCardText: {
    color: '#FFCB45',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2)
  },
  thirdCardText: {
    color: '#47709C',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2)
  },
  forthCardText: {
    color: '#EB0000',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2)
  },
  secondCardSubText: {
    color: '#FFFFFF',
    fontFamily: 'Outfit-Bold',
    fontSize: responsiveFontSize(2)
  },
  earningCardText: {
    color: '#2F2F2F',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2)
  },
  earningCardTextAmount: {
    color: '#2F2F2F',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(3),
    marginRight: 10
  },
  verticleLine: {
    height: '100%',
    width: 1,
    backgroundColor: '#909090',
  },
  earningCardTextNo: {
    color: '#2F2F2F',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2),
    marginLeft: 10
  },
  iconImage: {
    width: 22,
    height: 22,
    resizeMode: 'contain'
  },
  warningPopup: {
    backgroundColor: '#FFF1CE',
    borderColor: '#EDD493',
    borderWidth: 1,
    height: responsiveHeight(9),
    width: responsiveWidth(89),
    borderRadius: 12,
    marginBottom: responsiveHeight(2),
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  warningPopupView: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10
  },
  warningPopupText: {
    color: '#2F2F2F',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2),
    marginRight: responsiveWidth(5),
    width: responsiveWidth(45),
  },
  warningPopupViewText: {
    color: '#2E2E2E',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2)
  }
});