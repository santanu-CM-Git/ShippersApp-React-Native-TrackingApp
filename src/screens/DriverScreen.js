import React, { useContext, useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    TouchableWithoutFeedback,
    FlatList,
    StyleSheet,
    Dimensions,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from "@react-native-async-storage/async-storage";
import CustomSwitch from '../components/CustomSwitch';
import ListItem from '../components/ListItem';
import { AuthContext } from '../context/AuthContext';
import { getProducts } from '../store/productSlice'
import { API_URL } from '@env'
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { add } from '../store/cartSlice';
import { starWhiteImg, emailImg, forwordImg, ordersImg, phoneImg, starImg, userPhoto } from '../utils/Images';
import Loader from '../utils/Loader';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import CustomHeader from '../components/CustomHeader';
import Collapsible from 'react-native-collapsible';
import Accordion from 'react-native-collapsible/Accordion';
import CustomButton from '../components/CustomButton';
import { Dropdown } from 'react-native-element-dropdown';
import Modal from "react-native-modal";
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Icon from 'react-native-vector-icons/Entypo';
import ProgressCircle from 'react-native-progress-circle'
import StarRating from 'react-native-star-rating-widget';
// import SwitchSelector from "react-native-switch-selector";
import { TabView, TabBar, SceneMap } from 'react-native-tab-view';
import moment from 'moment';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

const BannerWidth = Dimensions.get('window').width;
const ITEM_WIDTH = Math.round(BannerWidth * 0.7)
const { height, width } = Dimensions.get('screen')
import { SafeAreaView } from 'react-native-safe-area-context';


export default function DriverScreen({  }) {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { data: products, status } = useSelector(state => state.products)
    //const { userInfo } = useContext(AuthContext)
    const [isModalVisible, setModalVisible] = useState(false);
    const [getData, setData] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [starCount, setStarCount] = useState(0)
    const [activeTabs, setActiveTabs] = useState({});
    const [singlestarCount, setSingleStarCount] = useState(3.5)


    useEffect(() => {

    }, [])
    useFocusEffect(
        React.useCallback(() => {

        }, [])
    )

    if (isLoading) {
        return (
            <Loader />
        )
    }

    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader commingFrom={'Reviews'} title={'Drivers'} onPress={() => navigation.goBack()} onPressProfile={() => navigation.navigate('Profile')} />
            <ScrollView style={styles.wrapper}>
                <Text style={styles.headerText}>Featured Drivers</Text>
                <View style={styles.shippingView}>
                    <View style={{ flexDirection: 'row' }}>
                        <View style={{ width: responsiveWidth(20) }}>
                            <View style={styles.profilePicSection}>
                                <Image
                                    source={userPhoto}
                                    style={styles.profilePicStyle}
                                />
                                <View style={styles.rateingView}>
                                    <Text style={styles.ratingText}>3.5</Text>
                                    <Image
                                        source={starImg}
                                        style={styles.staricon}
                                    />
                                </View>
                            </View>

                        </View>
                        <View style={{ width: responsiveWidth(60) }}>
                            <Text style={[styles.driverName, { marginBottom: 3 }]}>Thomas Smith</Text>
                            <Text style={[styles.productHeaderText, { marginBottom: 3 }]}>Truck Number: <Text style={styles.productHeaderValue}>GH124F9655</Text></Text>
                            <Text style={styles.productHeaderText}>Truck Details: <Text style={styles.productHeaderValue}>12 Wheler Truck</Text></Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView >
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
        //paddingBottom: responsiveHeight(2)
    },
    headerText:{
        fontSize: responsiveFontSize(2),
        color: '#2F2F2F',
        fontFamily: 'Outfit-Medium',
        marginBottom: responsiveHeight(2)
    },
    shippingView: {
        //height: responsiveHeight(20),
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
});