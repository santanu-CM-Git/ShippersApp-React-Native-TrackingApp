import React, { useState, useContext, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Dimensions, Image, TouchableOpacity } from 'react-native'
import * as Animatable from 'react-native-animatable';
import CustomHeader from '../components/CustomHeader'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { TextInput, LongPressGestureHandler, State } from 'react-native-gesture-handler'
import { addressWhiteImg, dubbleArrowImg, downloadImg, searchImg, userPhoto, acceptImg, declineImg } from '../utils/Images'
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
import { useNavigation } from '@react-navigation/native';
import RNFetchBlob from 'rn-fetch-blob';
import Toast from 'react-native-toast-message';
import moment from 'moment';
import { SafeAreaView } from 'react-native-safe-area-context';

const NewOrderScreen = () => {
    const { logout } = useContext(AuthContext);
    const [userInfo, setuserInfo] = useState([])
    const [startDay, setStartDay] = useState(null);
    const [endDay, setEndDay] = useState(null);
    const [isLoading, setIsLoading] = useState(false)
    const navigation = useNavigation();
    const [activeSections, setActiveSections] = useState([0]);
    const [collapsed, setCollapsed] = useState(true);
    const [getFaq, setFaq] = useState([
        {
            "total_expected_earning": "1400",
            "batch": [
                {
                    "batch_no": "Batch Number #111",
                    "order": [
                        {
                            "order_id": "T111",
                            "pickup_location": "hvhjkgkhjgkgk",
                            "pickup_lat": "54.0873",
                            "pickup_long": "54.0873",
                            "warehouse_location": "eeeewdefew",
                            "warehouse_lat": "65.55553",
                            "warehouse_long": "22.45678",
                            "delivery_location": "hvhjkgkhjgkgk",
                            "delivery_lat": "65.3777",
                            "delivery_long": "35.3333",
                            "total_order_amount": "700",
                            "status": "accepted",
                            "invoice_url":"https://www.clickdimensions.com/links/TestPDFfile.pdf",
                            "order_item": [
                                {
                                    "product_name": "surf",
                                    "product_price": "250",
                                    "product_qty": "2"
                                },
                                {
                                    "product_name": "Rice",
                                    "product_price": "450",
                                    "product_qty": "2"
                                }
                            ]
                        },
                        {
                            "order_id": "Y111",
                            "pickup_location": "hvhjkgkhjgkgk",
                            "pickup_lat": "54.0873",
                            "pickup_long": "54.0873",
                            "warehouse_location": "",
                            "warehouse_lat": "",
                            "warehouse_long": "",
                            "delivery_location": "hvhjkgkhjgkgk",
                            "delivery_lat": "65.3777",
                            "delivery_long": "35.3333",
                            "total_order_amount": "700",
                            "status": "accepted",
                            "invoice_url":"https://www.clickdimensions.com/links/TestPDFfile.pdf",
                            "order_item": [
                                {
                                    "product_name": "potato",
                                    "product_price": "250",
                                    "product_qty": "3"
                                },
                                {
                                    "product_name": "onion",
                                    "product_price": "450",
                                    "product_qty": "4"
                                }
                            ]
                        }
                    ]
                },
                {
                    "batch_no": "Batch Number #222",
                    "order": [
                        {
                            "order_id": "T222",
                            "pickup_location": "hvhjkgkhjgkgk",
                            "pickup_lat": "54.0873",
                            "pickup_long": "54.0873",
                            "warehouse_location": "",
                            "warehouse_lat": "",
                            "warehouse_long": "",
                            "delivery_location": "hvhjkgkhjgkgk",
                            "delivery_lat": "65.3777",
                            "delivery_long": "35.3333",
                            "total_order_amount": "700",
                            "invoice_url":"https://www.clickdimensions.com/links/TestPDFfile.pdf",
                            "order_item": [
                                {
                                    "product_name": "surf",
                                    "product_price": "250",
                                    "product_qty": "2"
                                },
                                {
                                    "product_name": "Rice",
                                    "product_price": "450",
                                    "product_qty": "2"
                                }
                            ]
                        },
                        {
                            "order_id": "Y222",
                            "pickup_location": "hvhjkgkhjgkgk",
                            "pickup_lat": "54.0873",
                            "pickup_long": "54.0873",
                            "warehouse_location": "",
                            "warehouse_lat": "",
                            "warehouse_long": "",
                            "delivery_location": "hvhjkgkhjgkgk",
                            "delivery_lat": "65.3777",
                            "delivery_long": "35.3333",
                            "total_order_amount": "700",
                            "invoice_url":"https://www.clickdimensions.com/links/TestPDFfile.pdf",
                            "order_item": [
                                {
                                    "product_name": "potato",
                                    "product_price": "250",
                                    "product_qty": "3"
                                },
                                {
                                    "product_name": "onion",
                                    "product_price": "450",
                                    "product_qty": "4"
                                }
                            ]
                        }
                    ]
                },
            ]
        }
    ]
    )

    const acceptSingleOrder = (orderId) => {
        console.log(orderId, 'for accept single order')
    }

    const declineSingleOrder = (orderId) => {
        console.log(orderId, 'for decline single order')
    }

    const invoiceDownload = (url) => {
        const { dirs } = RNFetchBlob.fs;
        RNFetchBlob.config({
            fileCache: true,
            addAndroidDownloads: {
                useDownloadManager: true,
                notification: true,
                mediaScannable: true,
                title: `invoice.pdf`,
                path: `${dirs.DownloadDir}/invoice..pdf`,
            },
        })
            .fetch('GET', "https://www.clickdimensions.com/links/TestPDFfile.pdf", {})
            .then((res) => {
                console.log('The file saved to ', res.path());
                // ToastAndroid.show('The file saved to ', res.path(), ToastAndroid.SHORT);
                Toast.show({
                    type: 'success',
                    text2: "PDF Downloaded successfully",
                    position: 'top',
                    topOffset: Platform.OS == 'ios' ? 55 : 20
                });
            })
            .catch((e) => {
                console.log(e)
            });
    }

    const toggleExpanded = () => {
        setCollapsed(!collapsed)
    };

    const setSections = sections => {
        setActiveSections(sections.includes(undefined) ? [] : sections)
    };

    const renderHeader = (section, _, isActive) => {

        return (
            <Animatable.View
                duration={400}
                style={[styles.header, isActive ? styles.active : styles.inactive]}
                transition="backgroundColor"
            >
                <View style={styles.questionView}>
                    <View style={{ width: responsiveWidth(70) }}>
                        {/* <Text style={styles.headerText}>{section.question}</Text> */}
                        <View style={{ flexDirection: 'row' }}>
                            <Image
                                source={addressWhiteImg}
                                style={styles.iconImage}
                            />
                            <Text style={styles.headerText}>{section.batch_no}</Text>
                        </View>
                    </View>

                    {isActive ?
                        <Icon name="keyboard-arrow-up" size={30} color="#FFFFFF" />
                        :
                        <Icon name="keyboard-arrow-down" size={30} color="#FFFFFF" />
                    }
                </View>
            </Animatable.View>
        );
    };

    const renderContent = (section, _, isActive) => {
        console.log(_)
        return (
            <Animatable.View
                duration={400}
                style={[styles.content, isActive ? styles.active : styles.inactive]}
                transition="backgroundColor"
            >
                <View style={styles.answerView}>
                    {section.order.map((item, index) => (

                        <View style={styles.table}>
                            <View style={styles.tableRow1}>
                                <View style={{ flexDirection: 'column', padding: 10, }}>
                                    <View style={styles.cellmain}>
                                        <Text style={styles.tableHeader1}>Order ID :</Text>
                                        <Text style={styles.tableHeader2}> {item.order_id}</Text>
                                    </View>
                                    {item.warehouse_location ?
                                        <Text style={{ color: '#339999' }}>(Warehouse Entry Required)</Text>
                                        : <></>}
                                </View>
                                <View style={{ flexDirection: 'row', paddingRight: 20 }}>
                                    <TouchableOpacity onPress={() => acceptSingleOrder(item?.order_id)}>
                                        <Image source={acceptImg} style={styles.iconImage2} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => declineSingleOrder(item?.order_id)}>
                                        <Image source={declineImg} style={styles.iconImage2} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            {item.pickup_location ?
                                <View style={{ padding: 10 }}>
                                    <Text style={styles.locationheader}>Pickup Location :</Text>
                                    <View style={{ justifyContent: 'center', }}>
                                        <Text style={styles.iconText}>{item.pickup_location}</Text>
                                    </View>
                                </View>
                                : <></>}
                            <View style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: StyleSheet.hairlineWidth, }} />
                            {item.warehouse_location ?
                                <View style={{ padding: 10 }}>
                                    <Text style={styles.locationheader}>Warehouse Location :</Text>
                                    <View style={{ justifyContent: 'center',}}>
                                        <Text style={styles.iconText}>{item.warehouse_location}</Text>
                                    </View>
                                </View> : <></>}
                            <View style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: StyleSheet.hairlineWidth, }} />
                            {item.delivery_location ?
                                <View style={{ padding: 10 }}>
                                    <Text style={styles.locationheader}>Delivery Location :</Text>
                                    <View style={{ justifyContent: 'center',}}>
                                        <Text style={styles.iconText}>{item.delivery_location}</Text>
                                    </View>
                                </View>
                                : <></>}
                            <View style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: StyleSheet.hairlineWidth, }} />
                            <View style={{ padding: 10 }}>
                                <Text style={styles.locationheader}>Order Items :</Text>
                                {item.order_item.map((orderitem, index) => (
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                                        <Text style={styles.iconText}>{orderitem?.product_qty} x {orderitem?.product_name}</Text>
                                        <Text style={styles.iconText}>₵{orderitem?.product_price}</Text>
                                    </View>
                                ))}
                                <View style={{ borderBottomColor: '#949494', borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 5 }} />
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                                    <Text style={styles.iconText}>Subtotal</Text>
                                    <Text style={styles.iconText}>₵{item?.total_order_amount}</Text>
                                </View>
                            </View>
                            <View style={styles.tableFooterRow1}>
                                <View style={styles.cellFootermain}>
                                    <TouchableOpacity onPress={()=>declineSingleOrder(item?.order_id)}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: responsiveWidth(40) }}>
                                        <Text style={{ color: '#BA0909', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(2), marginRight: 5 }}>Cancel Order</Text>
                                        <Image source={dubbleArrowImg} style={styles.iconImage} tintColor={'#BA0909'} />
                                    </View>
                                    </TouchableOpacity>
                                    <View style={styles.verticleLine}></View>
                                    <TouchableOpacity onPress={()=> invoiceDownload(item?.invoice_url)}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: responsiveWidth(40) }}>
                                        <Text style={{ color: '#949494', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(2), marginRight: 5 }}>Download</Text>
                                        <Image source={downloadImg} style={styles.iconImage} tintColor={'#339999'} />
                                    </View>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    )

                    )}
                </View>

                <CustomButton label={"Accept Batch"} buttonIcon={false} onPress={() => navigation.navigate('MapForAllPickup')} />
                <CustomButton label={"Decline Batch"} buttonIcon={false} buttonColor={'red'} onPress={() => navigation.navigate('MapForAllPickup')} />


            </Animatable.View>
        );
    }
    const fetchProfileDetails = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            axios.get(`${API_URL}/public/api/user`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    //console.log(res.data, 'user details')
                    let userInfo = res.data;
                    setuserInfo(userInfo)
                    setIsLoading(false);
                })
                .catch(e => {
                    console.log(`Profile error ${e}`)
                });
        });
    }

    useEffect(() => {
        //fetchProfileDetails()
    }, [])
    useFocusEffect(
        React.useCallback(() => {
            //fetchProfileDetails()
        }, [])
    )

    if (isLoading) {
        return (
            <Loader />
        )
    }

    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader commingFrom={'New Order'} onPress={() => navigation.goBack()} title={'New Order'} />
            <ScrollView style={styles.wrapper}>
                <View style={styles.table}>
                    <View style={styles.toptableRow1}>
                        <View style={styles.topcellmain}>
                            <Text style={styles.toptableHeader1}>Total Earning</Text>
                        </View>
                    </View>
                    <View style={{ padding: 15, backgroundColor: '#E0E0E0', flexDirection: 'row', justifyContent: 'center' }}>
                        <Text style={styles.toptableHeader2}>Expected Earning </Text>
                        <Text style={styles.toptableHeader3}>₵{getFaq[0]?.total_expected_earning} </Text>
                    </View>
                </View>
                <Accordion
                    activeSections={activeSections}
                    sections={getFaq[0]?.batch}
                    touchableComponent={TouchableOpacity}
                    renderHeader={renderHeader}
                    renderContent={renderContent}
                    duration={400}
                    onChange={setSections}
                />
            </ScrollView>

        </SafeAreaView>
    )
}

export default NewOrderScreen

const styles = StyleSheet.create({
    Container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    wrapper: {
        padding: 20,
        marginBottom: responsiveHeight(1)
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
    iconImage2: {
        width: 30,
        height: 30,
        marginRight: 10
    },
    buttonViewRed: {
        backgroundColor: '#FFF',
        borderColor: '#339999',
        borderWidth: 1,
        padding: 20,
        borderRadius: 8,
        marginBottom: 30,
        flexDirection: 'row',
        justifyContent: 'center',
        height: responsiveHeight(8)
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
        width: responsiveWidth(89),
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
        height: responsiveHeight(9),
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
});
