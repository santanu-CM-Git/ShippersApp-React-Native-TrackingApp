import React, { useState, useContext, useEffect, useMemo } from 'react'
import { View, Text, StyleSheet, ScrollView, Dimensions, Image, TouchableOpacity, Alert, Linking,TouchableWithoutFeedback } from 'react-native'
import * as Animatable from 'react-native-animatable';
import CustomHeader from '../components/CustomHeader'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { TextInput, LongPressGestureHandler, State } from 'react-native-gesture-handler'
import { addressWhiteImg, dubbleArrowImg, downloadImg, searchImg, userPhoto, acceptImg, declineImg, dateIconImg, alertIconImg, callIconImg, starImg, pickupAlertImg } from '../utils/Images'
import CustomButton from '../components/CustomButton'
import { AuthContext } from '../context/AuthContext';
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from 'axios';
import { API_URL, PAYSTACK_PUBLIC_KEY } from '@env'
import Loader from '../utils/Loader'
import { useFocusEffect } from '@react-navigation/native';
import { TabView, TabBar, SceneMap } from 'react-native-tab-view';
import Accordion from 'react-native-collapsible/Accordion';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import RNFetchBlob from 'rn-fetch-blob';
import Toast from 'react-native-toast-message';
import moment from 'moment';
import StarRating from 'react-native-star-rating-widget';
import RadioGroup from 'react-native-radio-buttons-group';
import { Paystack } from 'react-native-paystack-webview';
import { SafeAreaView } from 'react-native-safe-area-context';

const ShipmentTracking = () => {
    const { logout } = useContext(AuthContext);
    const [selectedId1, setSelectedId1] = useState('2');
    const [userInfo, setuserInfo] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const navigation = useNavigation();
    const [activeSections, setActiveSections] = useState([0]);
    const [collapsed, setCollapsed] = useState(true);
    const [totalExpectedEarning, settotalExpectedEarning] = useState(0)
    const [showPaystackWebView, setShowPaystackWebView] = useState(false);
    const [allOngoingShipmentList, setAllOngoingShipmentList] = useState([])

    //const acceptedOrders = getFaq[0]?.batch.flatMap(batch => batch.order.filter(order => order.status === "accepted"));

    const fetchNewOrders = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            axios.get(`${API_URL}/api/driver/all-on-going-shipment-list`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    let userInfo = res.data.response.records;
                    console.log(JSON.stringify(userInfo), 'fetch ongoing shipment');
                    setAllOngoingShipmentList(userInfo)
                    setIsLoading(false);
                })
                .catch(e => {
                    console.log(`all-on-going-shipment-list error ${e}`)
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


    const makeCall = (phonno) => {
        Linking.openURL(`tel:${phonno}`); // Replace with the actual phone number
    };

    if (isLoading) {
        return (
            <Loader />
        )
    }

    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader commingFrom={'Shipment Tracking'} onPress={() => navigation.goBack()} title={'Shipment Tracking'} />
            <ScrollView style={styles.wrapper}>
                <View style={{marginBottom: responsiveHeight(10)}}>
                {allOngoingShipmentList?.length > 0 ? (
                    allOngoingShipmentList.map((item, index) => (
                        <View style={styles.table}>
                            <View style={styles.tableRow1}>
                                <View style={{ flexDirection: 'column', padding: 10, }}>
                                    <View style={styles.cellmain}>
                                        <Text style={styles.tableHeader1}>Shipping ID :</Text>
                                        <Text style={styles.tableHeader2}> {item?.shipping_id}</Text>
                                    </View>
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
                                        <Text style={styles.nameText}>{item?.pickup_location?.shipping_for == 'for_myself' ? item?.pickup_location?.shipper_name : item?.pickup_location?.sender_name}</Text>
                                        <Text style={styles.iconText}>{item?.pickup_location?.pickup_location}</Text>
                                        {(item?.other?.pickup_region || item?.other?.pickup_territory || item?.other?.pickup_area) && (
                                            <View style={{ flexDirection: 'row', marginTop: 5, flexWrap: 'wrap' }}>
                                                {item?.other?.pickup_region && (
                                                    <Text style={styles.regionText}>Region: {item?.other?.pickup_region}</Text>
                                                )}
                                                {item?.other?.pickup_territory && (
                                                    <Text style={styles.regionText}> | Territory: {item?.other?.pickup_territory}</Text>
                                                )}
                                                {item?.other?.pickup_area && (
                                                    <Text style={styles.regionText}> | Area: {item?.other?.pickup_area}</Text>
                                                )}
                                            </View>
                                        )}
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
                                        {(item?.other?.delivery_region || item?.other?.delivery_territory || item?.other?.delivery_area) && (
                                            <View style={{ flexDirection: 'row', marginTop: 5, flexWrap: 'wrap' }}>
                                                {item?.other?.delivery_region && (
                                                    <Text style={styles.regionText}>Region: {item?.other?.delivery_region}</Text>
                                                )}
                                                {item?.other?.delivery_territory && (
                                                    <Text style={styles.regionText}> | Territory: {item?.other?.delivery_territory}</Text>
                                                )}
                                                {item?.other?.delivery_area && (
                                                    <Text style={styles.regionText}> | Area: {item?.other?.delivery_area}</Text>
                                                )}
                                            </View>
                                        )}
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
                                    <Text style={styles.locationheader}>Product Details</Text>
                                    <Text style={styles.productHeaderText}>Weight: <Text style={styles.productHeaderValue}>{item?.product_details?.weight} KG</Text></Text>
                                    <Text style={styles.productHeaderText}>Dimensions: <Text style={styles.productHeaderValue}>{item?.product_details?.dimension_b} Cm X {item?.product_details?.dimension_l} Cm</Text></Text>
                                    <Text style={styles.productHeaderText}>Load Cash Value: <Text style={styles.productHeaderValue}>₵{item?.other?.load_cache_value}</Text></Text>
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
                                        <Text style={styles.locationheader}>Driver Details :</Text>
                                        <TouchableOpacity onPress={() => makeCall(item?.other.driver_phone)}>
                                            <Image
                                                source={callIconImg}
                                                style={{ height: 25, width: 25, }}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                    <View style={{ flexDirection: 'row' }}>
                                        {/* <View style={{ width: responsiveWidth(20) }}> */}
                                        <View style={styles.profilePicSection}>

                                            {item?.other.driver_profilepic ?
                                                <Image
                                                    source={{ uri: item?.other.driver_profilepic }}
                                                    style={styles.profilePicStyle}
                                                /> :
                                                <Image
                                                    source={userPhoto}
                                                    style={styles.profilePicStyle}
                                                />
                                            }
                                            <View style={styles.rateingView}>
                                                <Text style={styles.ratingText}>3.5</Text>
                                                <Image
                                                    source={starImg}
                                                    style={styles.staricon}
                                                />
                                            </View>
                                        </View>

                                        {/* </View> */}
                                        <View style={{ width: responsiveWidth(60), marginLeft: responsiveWidth(2) }}>
                                            <Text style={[styles.driverName, { marginBottom: 3 }]}>{item?.other?.driver_name}</Text>
                                            <Text style={[styles.productHeaderText, { marginBottom: 3 }]}>Vehicle Number: <Text style={styles.productHeaderValue}>{item?.other.driver_vehicleregno}</Text></Text>
                                            <Text style={styles.productHeaderText}>Vehicle Details: <Text style={styles.productHeaderValue}>{item?.other.driver_vehicletype}</Text></Text>
                                        </View>
                                    </View>
                                </>
                            </View>
                            <View style={styles.tableFooterRow1}>
                                <View style={styles.cellFootermain}>
                                    {/* <TouchableOpacity onPress={() => declineSingleOrder(item?.order_id, "single")}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: responsiveWidth(40) }}>
                        <Text style={{ color: '#BA0909', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(2), marginRight: 5 }}>Cancel Order</Text>
                        <Image source={dubbleArrowImg} style={styles.iconImage} tintColor={'#BA0909'} />
                      </View>
                    </TouchableOpacity> */}
                                    {/* <View style={styles.verticleLine}></View> */}
                                    <TouchableWithoutFeedback onPress={() => navigation.navigate('LiveTracking', { "details": item })}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: responsiveWidth(40) }}>
                                            <Text style={{ color: '#000000', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(2), marginRight: 5 }}>Track this Shipment</Text>
                                            <Image source={dubbleArrowImg} style={styles.iconImage} tintColor={'#000000'} />
                                        </View>
                                    </TouchableWithoutFeedback>
                                </View>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={{ alignItems: 'center', marginTop: 20 }}>
                        <Text style={{ fontSize: 16, color: '#999' }}>No ongoing shipments available.</Text>
                    </View>
                )}
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

export default ShipmentTracking

const styles = StyleSheet.create({
    Container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    wrapper: {
        padding: responsiveWidth(5),
        marginBottom: responsiveHeight(1)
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
        alignItems: 'center',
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
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
        marginBottom: 5
    },
    tableHeader1: {
        color: '#339999',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
    },
    tableHeader2: {
        color: '#949494',
        fontFamily: 'Outfit-Medium',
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
    toptableRow1: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: '#ddd',
        height: responsiveHeight(7),
        backgroundColor: '#339999',
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10
    },
    toptableHeader1: {
        color: '#FFFFFF',
        fontFamily: 'Poppins-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'center',
    },
    toptableHeader2: {
        color: '#4D4B4B',
        fontFamily: 'Poppins-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'center',
    },
    toptableHeader3: {
        color: '#339999',
        fontFamily: 'Poppins-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'center',
    },
    topcellmain: {
        flex: 1,
        padding: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonwrapper: {
        paddingHorizontal: 20,
        position: 'absolute',
        bottom: 0,
        width: responsiveWidth(100)
    },
    tableFooterRow2: {
        flexDirection: 'row',
        borderBottomWidth: 0,
        borderColor: '#E0E0E0',
        height: responsiveHeight(7.3),
        width: responsiveWidth(90),
        backgroundColor: '#3F709E',
        borderBottomRightRadius: 10,
        borderBottomLeftRadius: 10
    },
    locationheader: {
        color: '#339999',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
        marginBottom: 5
    },
    iconText: {
        color: '#9C9C9C',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(2),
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
    productHeaderValue: {
        color: '#949494',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(2),
    },
    shippingView: {
        height: responsiveHeight(33),
        //width: responsiveWidth(89),
        backgroundColor: '#E0F0FF',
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
        color: '#3F709E',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2.2),
    },
    shippingViewHeader2: {
        color: '#6C6C6C',
        fontFamily: 'Outfit-Light',
        fontSize: responsiveFontSize(2),
        marginBottom: responsiveHeight(1)
    },
    cardImg: {
        height: 50,
        width: 50,
        borderRadius: 25
    },
    profilePicSection: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    profilePicStyle: {
        height: 60,
        width: 60,
        borderRadius: 30,
        resizeMode: 'contain',
        marginBottom: responsiveHeight(1)
    },
    rateingView: {
        backgroundColor: '#3F709E',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    ratingText: {
        fontSize: responsiveFontSize(1.5),
        color: '#FFFFFF',
        fontFamily: 'Outfit-Medium',
        marginRight: 5
    },
    staricon: {
        height: 15,
        width: 15,
        resizeMode: 'contain'
    },
    driverName: {
        fontSize: responsiveFontSize(2),
        color: '#000000',
        fontFamily: 'Outfit-Medium',
    },
    costText: {
        fontSize: responsiveFontSize(2),
        color: '#000000',
        fontFamily: 'Outfit-Medium',
    },
    costValue: {
        fontSize: responsiveFontSize(2),
        color: '#000000',
        fontFamily: 'Outfit-Medium',
    },
    itemTagView: {
        paddingHorizontal: 10,
        paddingVertical: 2,
        borderRadius: 15,
        marginRight: responsiveWidth(2),
        backgroundColor: "#2C7C00",
        borderRadius: 10
    },
    itemTagText: {
        color: '#FFF',
        fontFamily: 'DMSans-Semibold',
        fontSize: responsiveFontSize(1.5)
    },
    iconImage: {
        width: 23,
        height: 23,
    },
    regionText: {
        color: '#666666',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(1.6),
    },
});
