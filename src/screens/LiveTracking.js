import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image, Platform } from 'react-native';
import MapView, { Marker, AnimatedRegion } from 'react-native-maps';
import { GOOGLE_MAP_KEY, GOOGLE_MAP_KEY_ANDROID, GOOGLE_MAP_KEY_IOS, PUSHER_APP_KEY, PUSHER_APP_CLUSTER } from '@env';
import { icCurLoc, icGreenMarker, greenIndicator, icBike, userPhoto, starImg, deliverypoint } from '../utils/Images';
import MapViewDirections from 'react-native-maps-directions';
import Loader from '../utils/Loader';
import { locationPermission, getCurrentLocation } from '../helper/helperFunction';
import CustomHeader from '../components/CustomHeader';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Pusher from 'pusher-js/react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

const screen = Dimensions.get('window');
const ASPECT_RATIO = screen.width / screen.height;
const LATITUDE_DELTA = 0.04;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const LiveTracking = ({ route }) => {
    const navigation = useNavigation();
    const mapRef = useRef()
    const markerRef = useRef()

    const [state, setState] = useState({
        curLoc: {
            latitude: JSON.parse(route?.params?.details?.pickup_location?.pickup_lat),
            longitude: JSON.parse(route?.params?.details?.pickup_location?.pickup_lng),
        },
        destinationCords: {
            latitude: 22.5852,
            longitude: 88.2839
        },
        isLoading: false,
        coordinate: new AnimatedRegion({
            latitude: 22.5852,
            longitude: 88.2839,
            latitudeDelta: LATITUDE_DELTA,
            longitudeDelta: LONGITUDE_DELTA
        }),
        time: 0,
        distance: 0,
        heading: 0

    })

    const { curLoc, time, distance, destinationCords, isLoading, coordinate, heading } = state
    const updateState = (data) => setState((state) => ({ ...state, ...data }));

    const [shipmentData, setShipmentData] = useState(route?.params?.details)


    useEffect(() => {
        const pusher = new Pusher(PUSHER_APP_KEY, {
            cluster: PUSHER_APP_CLUSTER,
            encrypted: true
        });

        const channel = pusher.subscribe('tracking-channel'); // Change this to your actual channel name

        channel.bind('location-update', (data) => {
            console.log(shipmentData, 'shipmentDatashipmentData')
            //console.log(data, 'hhhhhhhhhhhhhhhhhhhh')

            if (shipmentData?.other?.driver_id === data.driverid) {
                //console.log('hiiii')
                if (data.latitude && data.longitude) {
                    updateLocation(JSON.parse(data.latitude), JSON.parse(data.longitude), JSON.parse(data.heading));

                    // Update destination if provided in data
                    // updateState({
                    //     destinationCords: {
                    //         latitude: shipmentData?.delivery_location?.delivery_lat,
                    //         longitude: shipmentData?.delivery_location?.delivery_lng
                    //     }
                    // });

                }
            }

        });

        return () => {
            channel.unbind_all();
            channel.unsubscribe();
            pusher.disconnect();
        };
    }, []);


    const updateLocation = (latitude, longitude, heading) => {
        animate(latitude, longitude);
        updateState({
            heading,
            curLoc: { latitude, longitude },
            coordinate: new AnimatedRegion({
                latitude,
                longitude,
                latitudeDelta: LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA
            })
        });
    };

    const animate = (latitude, longitude) => {
        const newCoordinate = { latitude, longitude };
        if (Platform.OS === 'android') {
            markerRef.current?.animateMarkerToCoordinate(newCoordinate, 3000);
        } else {
            coordinate.timing(newCoordinate).start();
        }
    };

    const onCenter = () => {
        mapRef.current.animateToRegion({
            latitude: curLoc.latitude,
            longitude: curLoc.longitude,
            latitudeDelta: LATITUDE_DELTA,
            longitudeDelta: LONGITUDE_DELTA
        })
    }

    const fetchTime = (d, t) => {
        updateState({
            distance: d,
            time: t
        })
    }

    useEffect(() => {
        console.log(shipmentData?.delivery_location?.delivery_lat, 'destinationCordsdestinationCordsdestinationCords');
        updateState({
            destinationCords: {
                latitude: JSON.parse(shipmentData?.delivery_location?.delivery_lat),
                longitude: JSON.parse(shipmentData?.delivery_location?.delivery_lng),
            }
        })
    }, [])

    return (
        <SafeAreaView style={styles.container}>
            <CustomHeader commingFrom={'Live Driver Tracking'} onPress={() => navigation.goBack()} title={'Live Driver Tracking'} />
            {/* {distance !== 0 && time !== 0 && (<View style={{ alignItems: 'center', marginVertical: 16,marginTop:30 }}>
                <Text>Time left: {time.toFixed(0)} </Text>
                <Text>Distance left: {distance.toFixed(0)}</Text>
            </View>)} */}
            {/* <View style={{ alignItems: 'center', marginVertical: 16, marginTop: responsiveHeight(2) }}>
                <Text>Time left: {time.toFixed(0)} </Text>
                <Text>Distance left: {distance.toFixed(0)}</Text>
            </View> */}
            <View style={{ flex: 1 }}>
                <MapView
                    ref={mapRef}
                    style={StyleSheet.absoluteFill}
                    initialRegion={{
                        ...curLoc,
                        latitudeDelta: LATITUDE_DELTA,
                        longitudeDelta: LONGITUDE_DELTA,
                    }}
                >

                    <Marker.Animated
                        ref={markerRef}
                        coordinate={coordinate}
                        image={icBike}
                        rotation={heading}  // Use rotation prop instead of transform
                        style={{ transform: [{ rotate: `${heading}deg` }] }}
                    >
                        {/* <Image
                            source={icBike}
                            style={{
                                width: 40,
                                height: 40,
                                transform: [{ rotate: `${heading}deg` }]
                            }}
                            resizeMode="contain"
                        /> */}
                    </Marker.Animated>

                    {Object.keys(destinationCords).length > 0 && (<Marker
                        coordinate={destinationCords}
                        image={deliverypoint}
                    />)}

                    {Object.keys(destinationCords).length > 0 && (<MapViewDirections
                        origin={curLoc}
                        destination={destinationCords}
                        apikey={Platform.OS == 'android' ? GOOGLE_MAP_KEY_ANDROID : GOOGLE_MAP_KEY_IOS}
                        strokeWidth={3}
                        strokeColor="#0E6767"
                        optimizeWaypoints={true}
                        onStart={(params) => {
                            console.log(`Started routing between "${params.origin}" and "${params.destination}"`);
                        }}
                        onReady={result => {
                            console.log(`Distance: ${result.distance} km`)
                            console.log(`Duration: ${result.duration} min.`)
                            fetchTime(result.distance, result.duration),
                                mapRef.current.fitToCoordinates(result.coordinates, {
                                    edgePadding: {
                                        // right: 30,
                                        // bottom: 300,
                                        // left: 30,
                                        // top: 100,
                                    },
                                });
                        }}
                        onError={(errorMessage) => {
                            // console.log('GOT AN ERROR');
                        }}
                    />)}
                </MapView>
                <TouchableOpacity
                    style={{
                        position: 'absolute',
                        bottom: 200,
                        right: 0
                    }}
                    onPress={onCenter}
                >
                    <Image source={greenIndicator} />
                </TouchableOpacity>
            </View>
            <View style={styles.carousel}>
                <View style={styles.table}>
                    <View style={styles.tableRow1}>
                        <View style={styles.cellmain}>
                            <Text style={styles.tableHeader1}>Shipping ID :</Text>
                            <Text style={styles.tableHeader2}>{shipmentData?.shipping_id}</Text>
                        </View>
                    </View>
                    <View style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: StyleSheet.hairlineWidth, marginHorizontal: 10, marginBottom: 10 }} />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10 }}>
                        <View style={{ flexDirection: 'row' }}>
                            <View style={{ width: responsiveWidth(20) }}>
                                <View style={styles.profilePicSection}>
                                    {shipmentData?.other?.driver_profilepic ?
                                        <Image
                                            source={{ uri: shipmentData?.other?.driver_profilepic }}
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

                            </View>
                            <View style={{ width: responsiveWidth(60) }}>
                                <Text style={[styles.driverName, { marginBottom: 3 }]}>{shipmentData?.other?.driver_name}</Text>
                                <Text style={[styles.productHeaderText, { marginBottom: 3 }]}>Truck Number: <Text style={styles.productHeaderValue}>{shipmentData?.other?.driver_vehicleregno}</Text></Text>
                                <Text style={styles.productHeaderText}>Truck Details: <Text style={styles.productHeaderValue}>{shipmentData?.other?.driver_vehicletype}</Text></Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    bottomCard: {
        backgroundColor: 'white',
        width: '100%',
        padding: 30,
        borderTopEndRadius: 24,
        borderTopStartRadius: 24
    },
    inpuStyle: {
        backgroundColor: 'white',
        borderRadius: 4,
        borderWidth: 1,
        alignItems: 'center',
        height: 48,
        justifyContent: 'center',
        marginTop: 16
    },
    //////////////////////
    carousel: {
        position: 'absolute',
        bottom: 0,
        marginBottom: 30,
        alignSelf: 'center'
    },
    table: {
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#fff',
        width: responsiveWidth(90),
        //height: responsiveHeight(42),
        borderRadius: 10,
        alignSelf: 'center',
        paddingBottom: 10
    },
    tableRow1: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: '#ddd',
        height: responsiveHeight(7),
        backgroundColor: '#DEFFFF',
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10
    },
    cellmain: {
        padding: 10,
        flexDirection: 'row',
        //justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 15

    },
    iconImage: {
        width: 15,
        height: 15,
        marginRight: 10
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
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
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

export default LiveTracking;
