import React, { useState, useContext, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Dimensions, Image, TouchableOpacity, Alert, Platform } from 'react-native'
import * as Animatable from 'react-native-animatable';
import CustomHeader from '../components/CustomHeader'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { TextInput, LongPressGestureHandler, State } from 'react-native-gesture-handler'
import { addressWhiteImg, dubbleArrowImg, downloadImg, searchImg, userPhoto, acceptImg, declineImg, dateIconImg, alertIconImg } from '../utils/Images'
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
import { Paystack } from 'react-native-paystack-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
const LoadStatus = ({ route }) => {
    const { logout } = useContext(AuthContext);
    const [userInfo, setuserInfo] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const navigation = useNavigation();
    const [activeSections, setActiveSections] = useState([0]);
    const [collapsed, setCollapsed] = useState(true);
    const [totalExpectedEarning, settotalExpectedEarning] = useState(0)
    const [allShipmentList, setAllShipmentList] = useState(route?.params?.details)
    const [showPaystackWebView, setShowPaystackWebView] = useState(false);

    //const acceptedOrders = getFaq[0]?.batch.flatMap(batch => batch.order.filter(order => order.status === "accepted"));

    const [getFaq, setFaq] = useState([])

    const fetchProfileDetails = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            axios.get(`${API_URL}/api/driver/shipper-me`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    console.log(res.data.response.records.data, 'user details from customheader')
                    let userInfo = res.data.response.records.data;
                    setuserInfo(userInfo)
                })
                .catch(e => {
                    console.log(`User Details Fetch error ${e}`)
                });
        });
    }

    useEffect(() => {
        fetchProfileDetails()
        console.log(route?.params?.details, 'load status details');
    }, [])

    const handleConfirm = () => {
        Alert.alert(
            "Confirmation",
            "Are you sure you want to proceed?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "OK", onPress: () => cancelShipment() }
            ]
        );
    };

    const paynow = () => {
        setShowPaystackWebView(true)
    }

    const afterSuccessPayment = (res) => {
        const option = {
            "email": userInfo?.email || 'shippers@kaya.com',
            "amount": allShipmentList?.other?.first_amount,
            "shhipping_id": allShipmentList?.id,
            "reference": res?.data?.transactionRef?.reference,
            "payment_type": 'first'
        }
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            setIsLoading(true)
            axios.post(`${API_URL}/api/driver/shipper-payment`, option, {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'multipart/form-data',
                    "Authorization": 'Bearer ' + usertoken,
                },
            })
                .then(res => {
                    console.log(res.data, 'asdsajkdhsajkdhsakjdhsakjdhsakj')
                    if (res.data.payment == '1') {
                        setIsLoading(false)
                        //setModalVisible(false);
                        Toast.show({
                            type: 'success',
                            text1: '',
                            text2: res.data.message,
                            position: 'top',
                            topOffset: Platform.OS == 'ios' ? 55 : 20
                        });
                        navigation.navigate('Home')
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
                    console.log(`user update error ${e}`)
                    console.log(e.response)
                    Alert.alert('Oops..', "Something went wrong", [
                        {
                            text: 'Cancel',
                            onPress: () => console.log('Cancel Pressed'),
                            style: 'cancel',
                        },
                        { text: 'OK', onPress: () => console.log('OK Pressed') },
                    ]);
                });
        });
    }

    const cancelShipment = () => {
        const option = {
            "id": allShipmentList?.id
        }
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            setIsLoading(true)
            axios.post(`${API_URL}/api/driver/shipper-upload-load-details-cancel`, option, {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'multipart/form-data',
                    "Authorization": 'Bearer ' + usertoken,
                },
            })
                .then(res => {
                    console.log(res.data)
                    if (res.data.response == true) {
                        setIsLoading(false)
                        Toast.show({
                            type: 'success',
                            text1: '',
                            text2: res.data.response.message,
                            position: 'top',
                            topOffset: Platform.OS == 'ios' ? 55 : 20
                        });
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
                    console.log(`user update error ${e}`)
                    console.log(e.response)
                    Alert.alert('Oops..', "Something went wrong", [
                        {
                            text: 'Cancel',
                            onPress: () => console.log('Cancel Pressed'),
                            style: 'cancel',
                        },
                        { text: 'OK', onPress: () => console.log('OK Pressed') },
                    ]);
                });
        });
    }

    if (isLoading) {
        return (
            <Loader />
        )
    }

    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader commingFrom={'Shipment Status'} onPress={() => navigation.goBack()} title={'Shipment Status'} />
            <ScrollView style={styles.wrapper}>
                <View style={styles.table}>
                    <View style={styles.tableRow1}>
                        <View style={{ flexDirection: 'column', padding: 10, }}>
                            <View style={styles.cellmain}>
                                <Text style={styles.tableHeader1}>Shipping ID :</Text>
                                <Text style={styles.tableHeader2}> {allShipmentList?.shipping_id}</Text>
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
                                    <Text style={styles.dateText}>{allShipmentList?.pickup_location?.pickup_date}</Text>
                                </View>
                            </View>
                            <View style={{ justifyContent: 'center', }}>
                                <Text style={styles.nameText}>{allShipmentList?.pickup_location?.shipping_for == 'for_myself' ? allShipmentList?.pickup_location?.shipper_name : allShipmentList?.pickup_location?.sender_name}</Text>
                                <Text style={styles.iconText}>{allShipmentList?.pickup_location?.pickup_location}</Text>
                                {(allShipmentList?.other?.pickup_region || allShipmentList?.other?.pickup_territory || allShipmentList?.other?.pickup_area) && (
                                    <View style={{ flexDirection: 'row', marginTop: 5, flexWrap: 'wrap' }}>
                                        {allShipmentList?.other?.pickup_region && (
                                            <Text style={styles.regionText}>Region: {allShipmentList?.other?.pickup_region}</Text>
                                        )}
                                        {allShipmentList?.other?.pickup_territory && (
                                            <Text style={styles.regionText}> | Territory: {allShipmentList?.other?.pickup_territory}</Text>
                                        )}
                                        {allShipmentList?.other?.pickup_area && (
                                            <Text style={styles.regionText}> | Area: {allShipmentList?.other?.pickup_area}</Text>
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
                                    <Text style={styles.dateText}>{allShipmentList?.delivery_location?.delivery_date}</Text>
                                </View>
                            </View>
                            <View style={{ justifyContent: 'center', }}>
                                <Text style={styles.nameText}>{allShipmentList?.delivery_location?.recipient_name}</Text>
                                <Text style={styles.iconText}>{allShipmentList?.delivery_location?.delivery_location}</Text>
                                {(allShipmentList?.other?.delivery_region || allShipmentList?.other?.delivery_territory || allShipmentList?.other?.delivery_area) && (
                                    <View style={{ flexDirection: 'row', marginTop: 5, flexWrap: 'wrap' }}>
                                        {allShipmentList?.other?.delivery_region && (
                                            <Text style={styles.regionText}>Region: {allShipmentList?.other?.delivery_region}</Text>
                                        )}
                                        {allShipmentList?.other?.delivery_territory && (
                                            <Text style={styles.regionText}> | Territory: {allShipmentList?.other?.delivery_territory}</Text>
                                        )}
                                        {allShipmentList?.other?.delivery_area && (
                                            <Text style={styles.regionText}> | Area: {allShipmentList?.other?.delivery_area}</Text>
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
                            <Text style={styles.productHeaderText}>Weight: <Text style={styles.productHeaderValue}>{allShipmentList?.product_details?.weight} KG</Text></Text>
                            <Text style={styles.productHeaderText}>Dimensions: <Text style={styles.productHeaderValue}>{allShipmentList?.product_details?.dimension_l} Cm X {allShipmentList?.product_details?.dimension_b} Cm</Text></Text>
                            <Text style={styles.productHeaderText}>Load Cash Value: <Text style={styles.productHeaderValue}>₵{allShipmentList?.other?.load_cache_value}</Text></Text>
                        </>
                    </View>

                </View>
                <View style={styles.shippingView}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                        <Image
                            source={alertIconImg}
                            style={{ height: 20, width: 20, marginRight: 5, resizeMode: 'contain' }}
                        />
                        <Text style={styles.shippingViewHeader}>Admin Accepted the shipping</Text>
                    </View>
                    <Text style={styles.shippingViewHeader2}>1. Pay 70% of total cost of shipment</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.costText}>Total Cost</Text>
                        <Text style={styles.costValue}>₵{allShipmentList?.other?.total_amount}</Text>
                    </View>
                    <View
                        style={{
                            marginVertical: 10,
                            borderBottomColor: '#BCCFE1',
                            borderBottomWidth: StyleSheet.hairlineWidth + 1,
                        }}
                    />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.costText}>Initial payment (30%):</Text>
                        <View style={{ flexDirection: 'row' }}>
                            <Text style={styles.costValue}>₵{allShipmentList?.other?.first_amount}</Text>
                        </View>
                    </View>
                    <View
                        style={{
                            marginVertical: 10,
                            borderBottomColor: '#BCCFE1',
                            borderBottomWidth: StyleSheet.hairlineWidth + 1,
                        }}
                    />
                    <Text style={styles.shippingViewHeader2}>2. Pay remaining 70% of the total cost when driver is assigned</Text>


                </View>
                <View style={{ marginTop: 10, marginBottom: -responsiveHeight(2) }}>
                    <CustomButton label={"Cancel Request"} buttonColor={"red"} buttonIcon={false} onPress={() => handleConfirm()} />
                </View>
                <View style={{ marginTop: 10, marginBottom: responsiveHeight(10) }}>
                    <CustomButton label={`Pay $${allShipmentList?.other?.first_amount}`} buttonIcon={false} onPress={() => paynow()} />
                </View>
            </ScrollView>
            {showPaystackWebView && (
                <Paystack
                    paystackKey={PAYSTACK_PUBLIC_KEY}
                    amount={allShipmentList?.other?.first_amount}
                    currency="GHS"
                    billingEmail={userInfo?.email || "shippers@kaya.com"}
                    activityIndicatorColor="#339999"
                    onCancel={(e) => {
                        console.log("cancel payment");
                        setShowPaystackWebView(false)
                    }}
                    onSuccess={(res) => {
                        console.log(res, "success payment");
                        afterSuccessPayment(res)
                        setShowPaystackWebView(false)
                    }}
                    autoStart={true}
                />
            )}
        </SafeAreaView>
    )
}

export default LoadStatus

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
        backgroundColor: '#F6F6F6',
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
        //height: responsiveHeight(20),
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
    regionText: {
        color: '#666666',
        fontFamily: 'Outfit-Regular',
        fontSize: responsiveFontSize(1.6),
    },
});
