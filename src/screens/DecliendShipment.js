import React, { useState, useContext, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, PermissionsAndroid, Dimensions } from 'react-native'
import * as Animatable from 'react-native-animatable';
import CustomHeader from '../components/CustomHeader'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { TextInput, LongPressGestureHandler, State, TouchableWithoutFeedback } from 'react-native-gesture-handler'
import { addressWhiteImg, dubbleArrowImg, downloadImg, searchImg, userPhoto, dateIconImg, alertIconImg } from '../utils/Images'
import CustomButton from '../components/CustomButton'
import { AuthContext } from '../context/AuthContext';
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from 'axios';
import { API_URL } from '@env'
import Loader from '../utils/Loader'
import { useFocusEffect } from '@react-navigation/native';
import { TabView, TabBar, SceneMap } from 'react-native-tab-view';
import Accordion from 'react-native-collapsible/Accordion';
import Icon from 'react-native-vector-icons/MaterialIcons';
import EIcon from 'react-native-vector-icons/Entypo';
import { useNavigation } from '@react-navigation/native';
import GetLocation from 'react-native-get-location'
import Toast from 'react-native-toast-message';
import RNFetchBlob from 'rn-fetch-blob';
import Modal from "react-native-modal";
import StarRating from 'react-native-star-rating-widget';
import InputField from '../components/InputField';
import { SafeAreaView } from 'react-native-safe-area-context';

const screen = Dimensions.get('window');
const ASPECT_RATIO = screen.width / screen.height;
const LATITUDE_DELTA = 0.04;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const DecliendShipment = () => {
    const navigation = useNavigation();
    const [activeSections, setActiveSections] = useState([]);
    const [collapsed, setCollapsed] = useState(true);
    const [getFaq, setFaq] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [allDeclinedShipmentList, setAllDeclinedShipmentList] = useState([])


    const fetchNewOrders = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            axios.get(`${API_URL}/api/driver/all-decline-shipment-list`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    let userInfo = res.data.response.records;
                    console.log(JSON.stringify(userInfo), 'fetch decline shipment');
                    setAllDeclinedShipmentList(userInfo)
                    setIsLoading(false);
                })
                .catch(e => {
                    console.log(`all-decline-shipment-list error ${e}`)
                });
        });
    }
    useEffect(() => {
        fetchNewOrders()
    }, [])
    useFocusEffect(
        React.useCallback(() => {
            fetchNewOrders()
        }, [])
    )
    if (isLoading) {
        return (
            <Loader />
        )
    }

    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader commingFrom={'Decliend Shipping'} onPress={() => navigation.goBack()} title={'Decliend Shipping'} />
            <ScrollView style={styles.wrapper}>
                <View style={{ marginBottom: responsiveHeight(12) }}>
                    {allDeclinedShipmentList?.length > 0 ? (
                        allDeclinedShipmentList.map((item, index) => (
                            <View style={styles.table}>
                                <View style={styles.tableRow1}>
                                    <View style={styles.cellmain}>
                                        <Text style={styles.tableHeader1}>Ship ID :</Text>
                                        <Text style={styles.tableHeader2}> {item?.shipping_id}</Text>
                                    </View>
                                    <View style={[styles.cellmain, { justifyContent: 'flex-end' }]}>
                                        <Image
                                            source={alertIconImg}
                                            style={{ height: 18, width: 18, marginRight: 5, resizeMode: 'contain' }}
                                        />
                                        <Text style={styles.shippingViewHeader}>Decliend</Text>
                                    </View>
                                </View>
                                <View style={{ padding: 10 }}>
                                    <>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={styles.locationheader}>Pickup Location :</Text>
                                            <View style={{ flexDirection: 'row' }}>
                                                <Image
                                                    source={dateIconImg}
                                                    style={{ height: 18, width: 18, marginRight: 5 }}
                                                />
                                                <Text style={styles.dateText}>{item?.pickup_location?.pickup_date}</Text>
                                            </View>
                                        </View>
                                        <View style={{ justifyContent: 'center', }}>
                                            <Text style={styles.nameText}>{item?.pickup_location?.sender_name}</Text>
                                            <Text style={styles.iconText}>{item?.pickup_location?.pickup_location}</Text>
                                        </View>
                                        <View
                                            style={{
                                                marginVertical: 10,
                                                borderBottomColor: '#F3F3F3',
                                                borderBottomWidth: StyleSheet.hairlineWidth + 3,
                                            }}
                                        />
                                    </>
                                    <>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={styles.locationheader}>Delivery Location :</Text>
                                            <View style={{ flexDirection: 'row' }}>
                                                <Image
                                                    source={dateIconImg}
                                                    style={{ height: 18, width: 18, marginRight: 5 }}
                                                />
                                                <Text style={styles.dateText}>{item?.delivery_location?.delivery_date}</Text>
                                            </View>
                                        </View>
                                        <View style={{ justifyContent: 'center', }}>
                                            <Text style={styles.nameText}>{item?.delivery_location?.recipient_name}</Text>
                                            <Text style={styles.iconText}>{item?.delivery_location?.delivery_location}</Text>
                                        </View>
                                    </>

                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={{ alignItems: 'center', marginTop: 20 }}>
                            <Text style={{ fontSize: 16, color: '#999' }}>No Decliend Shipments.</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DecliendShipment

const styles = StyleSheet.create({
    Container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    wrapper: {
        padding: responsiveWidth(5),
        marginBottom: responsiveHeight(1),
    },
    headerText: {
        color: '#FFFFFF',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        marginLeft: 10
    },
    questionView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: '#339999',
        borderColor: '#339999',
        borderWidth: 1,
        borderRadius: 10,
        marginBottom: 5
    },
    answerView: {
        //paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderColor: '#E0E0E0',
        borderWidth: 0,
        marginBottom: responsiveHeight(11)
    },
    iconImage: {
        width: 23,
        height: 23,
    },
    buttonViewRed: {
        backgroundColor: '#FFF',
        borderColor: '#339999',
        borderWidth: 1,
        //padding: 2,
        borderRadius: 8,
        marginBottom: 30,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: responsiveHeight(7)
    },
    buttonTextRed: {
        fontFamily: 'Outfit-Medium',
        textAlign: 'center',
        fontWeight: '400',
        fontSize: 16,
        color: '#339999',
    },
    table: {
        borderWidth: 1,
        borderColor: '#ddd',
        //margin: 10,
        width: responsiveWidth(90),
        //height: responsiveHeight(56.4),
        borderRadius: 10,
        marginBottom: 10
    },
    tableRow1: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderColor: '#ddd',
        height: responsiveHeight(7),
        backgroundColor: '#DEFFFF',
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10
    },
    tableFooterRow1: {
        flexDirection: 'row',
        borderBottomWidth: 0,
        borderColor: '#E0E0E0',
        height: responsiveHeight(7),
        backgroundColor: '#FFCB45',
        borderBottomRightRadius: 10,
        borderBottomLeftRadius: 10
    },
    cellmain: {
        flex: 1,
        padding: 10,
        flexDirection: 'row',
        //justifyContent: 'center',
        alignItems: 'center',
    },
    cellFootermain: {
        flex: 1,
        padding: 10,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
    },
    locationheader: {
        color: '#339999',
        fontFamily: 'Poppins-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
        marginBottom: 5
    },
    tableHeader1: {
        color: '#339999',
        fontFamily: 'Poppins-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
    },
    tableHeader2: {
        color: '#949494',
        fontFamily: 'Poppins-Medium',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
    },
    iconText: {
        color: '#9C9C9C',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(2),

    },
    verticleLine: {
        height: '100%',
        width: 1,
        backgroundColor: '#E0E0E0',
    },
    dateText: {
        color: '#989898',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.7),
    },
    nameText: {
        color: '#000000',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(2),
    },
    productHeaderText: {
        color: '#3F709E',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(2),
    },
    shippingViewHeader: {
        color: '#3F709E',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.8),
    },
    tableFooterRow2: {
        flexDirection: 'row',
        borderBottomWidth: 0,
        borderColor: '#E0E0E0',
        height: responsiveHeight(7),
        backgroundColor: '#F6F6F6',
        borderBottomRightRadius: 10,
        borderBottomLeftRadius: 10
    },
});