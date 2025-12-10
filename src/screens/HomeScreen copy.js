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
      <ScrollView style={styles.wrapper} refreshControl={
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
        <View style={styles.shippingView}>
          <Text style={styles.shippingViewHeader}>Ship anything anywhere</Text>
          <Text style={styles.shippingViewHeader2}>Reliable delivery solutions to get anything you need, wherever it needs to go</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AddShippingDetails')}>
            <View style={styles.shippingButtonView}>
              <Text style={styles.shippingButtonText}>Upload Shipping Details</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View
          style={{
            marginVertical: 10,
            borderBottomColor: '#F3F3F3',
            borderBottomWidth: StyleSheet.hairlineWidth + 3,
          }}
        />
        <View style={{ marginBottom: responsiveHeight(15) }}>
          <View style={{ marginTop: responsiveHeight(1) }}>
            <Text style={styles.dashboardHeader}>Quick Actions</Text>
          </View>
          {/* <View style={{ width: responsiveWidth(40), position: 'absolute', top: -10, right: 0, padding: 10 }}>
            <Dropdown
              style={[styles.dropdown, isFocus && { borderColor: 'blue' }]}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              itemTextStyle={styles.selectedTextStyle}
              data={data}
              //search
              maxHeight={300}
              labelField="label"
              valueField="value"
              placeholder={!isFocus ? 'Select item' : '...'}
              searchPlaceholder="Search..."
              value={value}
              onFocus={() => setIsFocus(true)}
              onBlur={() => setIsFocus(false)}
              onChange={item => {
                //setValue(item.value);
                if (item.value == '2') {
                  setValue('2');
                  toggleModal()
                } else if (item.value == '1') {
                  console.log(item.value, 'jjjjjj')
                  setValue('1');
                  fetchData(item.value)
                }
                setIsFocus(false);
              }}
            />
          </View> */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, marginBottom: 10 }}>
            <TouchableOpacity onPress={() => navigation.navigate('OrderScreen', { pageFrom: 'ScheduledShipping' })}>
              <View style={styles.firstCardView}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',width: responsiveWidth(35), }}>
                  <Image source={scheduledPickUpImg} style={styles.imageStyle} />
                  <View style={{ height: 30, width: 60, borderRadius: 50 / 1, backgroundColor: '#3A3232', justifyContent: 'center', alignItems: 'center', }}>
                    <Text style={styles.secondCardSubText}>{noOfSchedulePickup}</Text>
                  </View>
                </View>
                <Text style={styles.firstCardText}>Scheduled Pick Up</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('ShipmentTracking')}>
              {/* <View style={styles.firstCardView}>
                <View style={{ height: 50, width: 50, borderRadius: 50 / 2, backgroundColor: '#FFCB45', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={styles.secondCardSubText}>{noOfLoadinTransit}</Text>
                </View>
                <Text style={styles.secondCardText}>Load In Transit</Text>
              </View> */}
               <View style={styles.firstCardView}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',width: responsiveWidth(35), }}>
                  <Image source={loadInTransitImg} style={styles.imageStyle} />
                  <View style={{ height: 30, width: 60, borderRadius: 50 / 1, backgroundColor: '#3A3232', justifyContent: 'center', alignItems: 'center', }}>
                    <Text style={styles.secondCardSubText}>{noOfLoadinTransit}</Text>
                  </View>
                </View>
                <Text style={styles.secondCardText}>Load In Transit</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, marginBottom: 10 }}>
            <TouchableOpacity onPress={() => navigation.navigate('OrderScreen', { pageFrom: 'completedShipping' })}>
              {/* <View style={styles.firstCardView}>
                <View style={{ height: 50, width: 50, borderRadius: 50 / 2, backgroundColor: '#3F709E', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={styles.secondCardSubText}>{noOfCompletedShipping}</Text>
                </View>
                <Text style={styles.thirdCardText}>Completed Shipping</Text>
              </View> */}
               <View style={styles.firstCardView}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',width: responsiveWidth(35), }}>
                  <Image source={completedShippingImg} style={styles.imageStyle} />
                  <View style={{ height: 30, width: 60, borderRadius: 50 / 1, backgroundColor: '#3A3232', justifyContent: 'center', alignItems: 'center', }}>
                    <Text style={styles.secondCardSubText}>{noOfCompletedShipping}</Text>
                  </View>
                </View>
                <Text style={styles.thirdCardText}>Completed Shipping</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('DecliendShipment')}>
              {/* <View style={styles.firstCardView}>
                <View style={{ height: 50, width: 50, borderRadius: 50 / 2, backgroundColor: '#EB0000', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={styles.secondCardSubText}>{noOfDecliendShipping}</Text>
                </View>
                <Text style={styles.forthCardText}>Declined Shipping</Text>
              </View> */}
               <View style={styles.firstCardView}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',width: responsiveWidth(35), }}>
                  <Image source={declinedShippingImg} style={styles.imageStyle} />
                  <View style={{ height: 30, width: 60, borderRadius: 50 / 1, backgroundColor: '#3A3232', justifyContent: 'center', alignItems: 'center', }}>
                    <Text style={styles.secondCardSubText}>{noOfDecliendShipping}</Text>
                  </View>
                </View>
                <Text style={styles.forthCardText}>Declined Shipping</Text>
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
    backgroundColor: '#fff',
    paddingTop: responsiveHeight(1)
  },
  wrapper: {
    padding: 20,
    //marginBottom: responsiveHeight(12)
  },
  dashboardHeader: {
    color: '#2F2F2F',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2.5)
  },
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
    //alignItems: 'center',
    //justifyContent: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(15),
    padding: 20
  },
  shippingView: {
    height: responsiveHeight(20),
    //width: responsiveWidth(89),
    backgroundColor: '#F3FFFF',
    borderRadius: 8,
    flexDirection: 'column',
    //alignItems: 'center',
    //justifyContent: 'center',
    borderColor: '#D2EDED',
    borderWidth: 1,
    marginBottom: responsiveHeight(2),
    padding: 10
  },
  shippingViewHeader: {
    color: '#000000',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2.5),
    marginBottom: responsiveHeight(1)
  },
  shippingViewHeader2: {
    color: '#6C6C6C',
    fontFamily: 'Outfit-Light',
    fontSize: responsiveFontSize(2),
    marginBottom: responsiveHeight(1)
  },
  shippingButtonView: {
    backgroundColor: '#339999',
    // borderColor: '#E0E0E0',
    // borderWidth: 1,
    height: responsiveHeight(5),
    width: responsiveWidth(57),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10
  },
  shippingButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(2),
    width: responsiveWidth(45),
  },
  firstCardView: {
    height: responsiveHeight(17),
    width: responsiveWidth(43),
    backgroundColor: '#F6F6F6',
    borderRadius: 8,
    flexDirection: 'column',
    alignItems: 'center',
    //justifyContent: 'center',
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
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    //justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20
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