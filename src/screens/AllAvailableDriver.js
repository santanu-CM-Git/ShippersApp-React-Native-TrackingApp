import React, { useContext, useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    TouchableWithoutFeedback,
    FlatList,
    StyleSheet,
    Dimensions,
    RefreshControl,
    Alert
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
import { starWhiteImg, emailImg, forwordImg, ordersImg, phoneImg } from '../utils/Images';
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
import { SafeAreaView } from 'react-native-safe-area-context';

const BannerWidth = Dimensions.get('window').width;
const ITEM_WIDTH = Math.round(BannerWidth * 0.7)
const { height, width } = Dimensions.get('screen')

export default function AllAvailableDriver({ }) {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { data: products, status } = useSelector(state => state.products)
    //const { userInfo } = useContext(AuthContext)
    const [isModalVisible, setModalVisible] = useState(false);
    const [getData, setData] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [starCount, setStarCount] = useState(0)
    const [activeTabs, setActiveTabs] = useState({});
    const [singlestarCount, setSingleStarCount] = useState(3.5)
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchReview()
    }, []);

    const toggleTab = (index, tabKey) => {
        setActiveTabs((prevState) => ({
            ...prevState,
            [index]: tabKey,
        }));
    };

    const fetchReview = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            console.log(usertoken);

            axios.get(`${API_URL}/api/driver/driver-list`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    console.log(JSON.stringify(res.data))
                    if (res.data.response.status.code === 200) {
                        setIsLoading(false)
                        setRefreshing(false);
                        setData(res.data.response.records)
                    } else {
                        setIsLoading(false)
                        setRefreshing(false);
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
                    setRefreshing(false);
                    console.log(`user register error ${e}`)
                    console.log(e.response.data)
                    // Alert.alert('Oops..', e.response.data?., [
                    //     {
                    //         text: 'Cancel',
                    //         onPress: () => console.log('Cancel Pressed'),
                    //         style: 'cancel',
                    //     },
                    //     { text: 'OK', onPress: () => console.log('OK Pressed') },
                    // ]);
                });
        });
    }

    useEffect(() => {
        fetchReview();
    }, [])

    useFocusEffect(
        React.useCallback(() => {
            fetchReview()
        }, [])
    )

    const renderReviewItem = ({ item, index }) => (
        <View style={styles.table} key={index}>
            <View style={styles.tableRow1}>
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ color: '#339999', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2) }}>{item?.driver?.name} </Text>
                </View>
            </View>
            <View style={styles.tableRow3}>
                <View style={{ padding: 10 }}>
                    <View>
                        <View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ color: '#339999', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2) }}>Rating</Text>
                                <StarRating
                                    disabled={true}
                                    maxStars={5}
                                    rating={item?.rating||4}
                                    starSize={20}
                                    fullStarColor={'#FFCB45'}
                                />
                            </View>
                            {/* <Text style={{ color: '#949494', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2) }}>{item?.review}</Text> */}
                        </View>
                    </View> 
                </View>
            </View>
            <View style={styles.tableRow3}>
                <View style={{ padding: 10 }}>
                    <View>
                        <View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                               
                                <Text style={{ color: '#949494', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2) }}>{item?.address}</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );

    const renderEmptyComponent = () => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No drivers found</Text>
        </View>
    );

    const keyExtractor = (item, index) => {
        return item?.id ? item.id.toString() : index.toString();
    };

    const ItemSeparatorComponent = () => <View style={{ height: 0 }} />;

    if (isLoading) {
        return (
            <Loader />
        )
    }

    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader 
                commingFrom={'All Available Driver'} 
                title={'All Available Driver'} 
                onPress={() => navigation.goBack()} 
                onPressProfile={() => navigation.navigate('Profile')} 
            />
            <FlatList
                data={getData}
                renderItem={renderReviewItem}
                keyExtractor={keyExtractor}
                contentContainerStyle={styles.flatListContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl 
                        refreshing={refreshing} 
                        onRefresh={onRefresh} 
                        tintColor="#339999" 
                        colors={['#339999']} 
                    />
                }
                ListEmptyComponent={renderEmptyComponent}
                ItemSeparatorComponent={ItemSeparatorComponent}
                removeClippedSubviews={true}
                maxToRenderPerBatch={10}
                windowSize={10}
                initialNumToRender={8}
                getItemLayout={(data, index) => ({
                    length: responsiveHeight(15), // Approximate height of each review item
                    offset: responsiveHeight(15) * index,
                    index,
                })}
            />
            {/* Floating Action Button for Map View */}
            <TouchableOpacity 
                style={styles.floatingButton}
                onPress={() => navigation.navigate('MapForAllDrivers')}
            >
                <View style={styles.floatingButtonInner}>
                    <Text style={styles.floatingButtonText}>📍</Text>
                    <Text style={styles.floatingButtonLabel}>Map View</Text>
                </View>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    Container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingTop: responsiveHeight(1)
    },
    flatListContainer: {
        padding: 20,
        paddingBottom: responsiveHeight(4),
    },
    iconimg: {
        height: responsiveHeight(5),
        width: responsiveWidth(5),
        resizeMode: 'contain',
    },
    headerText: {
        color: '#3A3232',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
    },
    questionView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: '#F8F7F9',
        borderColor: '#E0E0E0',
        borderWidth: 1,
        borderRadius: 10,
        marginBottom: 5
    },
    answerView: {
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderColor: '#E0E0E0',
        borderWidth: 1,
        //paddingBottom:10
    },
    iconImage: {
        width: 23,
        height: 23,
    },
    firstCardView: {
        height: responsiveHeight(13),
        width: responsiveWidth(42),
        backgroundColor: '#F6F6F6',
        borderRadius: 8,
        padding: 10,
        borderColor: '#E0E0E0',
        borderWidth: 1
    },
    secondCardView: {
        height: responsiveHeight(15),
        width: responsiveWidth(89),
        backgroundColor: '#A7E7E7',
        borderRadius: 8,
        padding: 10,
        borderColor: '#A7E7E7',
        borderWidth: 1,
        marginBottom: 10
    },
    verticleLine: {
        height: '100%',
        width: 1,
        backgroundColor: '#339999',
    },
    dropdown: {
        height: responsiveHeight(4),
        width: responsiveWidth(35),
        borderColor: '#E0E0E0',
        borderWidth: 0.7,
        borderRadius: 8,
        paddingHorizontal: 8,
        marginTop: 5,
        backgroundColor: '#FFFFFF'
    },
    placeholderStyle: {
        fontSize: 16,
    },
    selectedTextStyle: {
        fontSize: 16,
    },
    inputSearchStyle: {
        height: 40,
        fontSize: 16,
    },
    table: {
        borderWidth: 1,
        borderColor: '#ddd',
        width: responsiveWidth(89),
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderBottomWidth: 1,
        marginBottom: responsiveHeight(2),
    },
    tableRow1: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderColor: '#A7E7E7',
        height: responsiveHeight(7),
        backgroundColor: '#DEFFFF',
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10,
        padding: 10
    },
    cellmain: {
        flex: 1,
        padding: 10,
        flexDirection: 'row',
        //justifyContent: 'center',
        alignItems: 'center',
    },
    tableRow3: {
        borderBottomWidth: 0,
        borderColor: '#ddd',
        //height: responsiveHeight(50),
    },
    tableHeader: {
        color: '#339999',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
    },
    tableHeader2: {
        color: '#716E6E',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.7),
        fontWeight: '500',
        textAlign: 'left'
    },
    cell: {
        width: responsiveWidth(28),
        padding: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: responsiveHeight(30)
    },
    emptyText: {
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        color: '#339999'
    },
    floatingButton: {
        position: 'absolute',
        bottom: responsiveHeight(12),
        right: responsiveWidth(5),
        backgroundColor: '#339999',
        borderRadius: 30,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    floatingButtonInner: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    floatingButtonText: {
        fontSize: responsiveFontSize(2.5),
        marginRight: 8,
    },
    floatingButtonLabel: {
        color: '#FFFFFF',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.8),
    },
});