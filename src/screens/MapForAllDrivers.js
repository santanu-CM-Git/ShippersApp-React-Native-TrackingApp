import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  Alert,
  Platform,
  Dimensions
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker, Callout, Circle } from 'react-native-maps';
import { request, PERMISSIONS } from 'react-native-permissions';
import Geolocation from '@react-native-community/geolocation';
import getDirections from 'react-native-google-maps-directions'
import Carousel from 'react-native-snap-carousel';
import CustomHeader from '../components/CustomHeader';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { phoneImg, emailImg, userPhoto, addressImg, pointerImg, drivermarkerImg, callIconImg } from '../utils/Images'
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from 'axios';
import { API_URL } from '@env'
import Loader from '../utils/Loader'
import GetLocation from 'react-native-get-location'
import { SafeAreaView } from 'react-native-safe-area-context';
import StarRating from 'react-native-star-rating-widget';
import { Linking } from 'react-native';

const RADIUS_OF_EARTH = 6378;

const MapForAllDrivers = ({ route }) => {
  const navigation = useNavigation();
  const [markers, setMarkers] = useState([]);
  const [coordinates, setCoordinates] = useState([]);
  const [currentLat, setCurrentLat] = useState('')
  const [currentLong, setCurrentLong] = useState('')
  const [initialPosition, setInitialPosition] = useState({
    latitude: 22.556749,
    longitude: 88.412102,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1
  });
  const _map = useRef(null);
  const _carousel = useRef(null);
  const [allDriverList, setAllDriverList] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [noDrivers, setNoDrivers] = useState(false)

  const getDistanceFromLocation = (from, to) => {
    const latF = from.lat / 180 * Math.PI;
    const lngF = from.lng / 180 * Math.PI;
    const latT = to.lat / 180 * Math.PI;
    const lngT = to.lng / 180 * Math.PI;
    const latD = Math.abs(latF - latT);
    const lngD = Math.abs(lngF - lngT);
    const latH = Math.pow(Math.sin(latD / 2), 2);
    const lngH = Math.pow(Math.sin(lngD / 2), 2);
    const delta = 2 * Math.asin(Math.sqrt(latH + Math.cos(latF) * Math.cos(latT) * lngH));
    return RADIUS_OF_EARTH * delta;
  }

  useEffect(() => {
    console.log('Getting current location...');
    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 60000,
    })
      .then(location => {
        console.log('Current location received:', location);
        setCurrentLat(location.latitude)
        setCurrentLong(location.longitude)
        let initialPosition = {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.09,
          longitudeDelta: 0.035
        };
        setInitialPosition(initialPosition);
        console.log('Initial position set:', initialPosition);
      })
      .catch(error => {
        const { code, message } = error;
        console.warn('Location error:', code, message);
        // Set default location if current location fails
        const defaultPosition = {
          latitude: 22.556749,
          longitude: 88.412102,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1
        };
        setInitialPosition(defaultPosition);
        console.log('Using default position:', defaultPosition);
      })
  }, [])

  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    return distance;
  }

  function deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  const fetchDriverDetails = () => {
    console.log('Starting to fetch driver details...');
    AsyncStorage.getItem('userToken', (err, usertoken) => {
      if (err || !usertoken) {
        console.log('Error getting user token:', err);
        setIsLoading(false);
        return;
      }
      
      console.log('Making API call to fetch drivers...');
      axios.get(`${API_URL}/api/driver/driver-list`, {
        headers: {
          "Authorization": 'Bearer ' + usertoken,
          "Content-Type": 'application/json'
        },
      })
        .then(res => {
          console.log('API Response received:', res.data);
          if (res.data.response.status.code === 200) {
            let driverData = res.data.response.records;
            console.log('Driver data:', JSON.stringify(driverData, null, 2));
            console.log('Number of drivers:', driverData?.length || 0);
            
            setAllDriverList(driverData)
            setIsLoading(false);
            
            if (!driverData || driverData.length === 0) {
              setNoDrivers(true);
              console.log('No drivers found.');
              return;
            }
            
            // Process driver data to create map coordinates
            const driverLocations = [];
            
            driverData.forEach((driver, index) => {
              console.log(`Processing driver ${index}:`, JSON.stringify(driver, null, 2));
              
              // Try different possible field names for coordinates - check driver_lat/driver_long first (most common)
              const driverLat = driver?.driver_lat || 
                                driver?.driver_latitude ||
                                driver?.lat || 
                                driver?.latitude || 
                                driver?.driver?.lat || 
                                driver?.driver?.latitude || 
                                driver?.location?.lat || 
                                driver?.location?.latitude ||
                                driver?.current_lat ||
                                driver?.current_latitude ||
                                driver?.driver?.current_lat ||
                                driver?.driver?.current_latitude ||
                                driver?.location_lat ||
                                driver?.location_latitude ||
                                (driver?.location && typeof driver.location === 'object' ? driver.location.lat || driver.location.latitude : null);
              
              const driverLng = driver?.driver_long || 
                                driver?.driver_longitude ||
                                driver?.lng || 
                                driver?.longitude || 
                                driver?.driver?.lng || 
                                driver?.driver?.longitude || 
                                driver?.location?.lng || 
                                driver?.location?.longitude ||
                                driver?.current_lng ||
                                driver?.current_longitude ||
                                driver?.driver?.current_lng ||
                                driver?.driver?.current_longitude ||
                                driver?.location_lng ||
                                driver?.location_longitude ||
                                (driver?.location && typeof driver.location === 'object' ? driver.location.lng || driver.location.longitude : null);
              
              console.log(`Driver ${index} - Full object keys:`, Object.keys(driver || {}));
              console.log(`Driver ${index} - Driver object keys:`, driver?.driver ? Object.keys(driver.driver) : 'No driver object');
              console.log(`Driver ${index} - Location object keys:`, driver?.location ? Object.keys(driver.location) : 'No location object');
              console.log(`Driver ${index} - Extracted coordinates: lat=${driverLat}, lng=${driverLng}`);
              
              // Try to parse coordinates even if they're strings
              let parsedLat = null;
              let parsedLng = null;
              
              if (driverLat !== null && driverLat !== undefined && driverLat !== '') {
                parsedLat = parseFloat(driverLat);
                if (isNaN(parsedLat)) parsedLat = null;
              }
              
              if (driverLng !== null && driverLng !== undefined && driverLng !== '') {
                parsedLng = parseFloat(driverLng);
                if (isNaN(parsedLng)) parsedLng = null;
              }
              
              console.log(`Driver ${index} - Parsed coordinates: lat=${parsedLat}, lng=${parsedLng}`);
              
              if (parsedLat !== null && parsedLng !== null && parsedLat !== 0 && parsedLng !== 0) {
                const driverLocation = {
                  id: driver?.id || driver?.driver?.id || `driver_${index}`,
                  name: driver?.driver?.name || driver?.name || 'Unknown Driver',
                  latitude: parsedLat,
                  longitude: parsedLng,
                  image: drivermarkerImg,
                  driverId: driver?.id || driver?.driver?.id,
                  address: driver?.address || 'Address not available',
                  rating: driver?.rating || 0,
                  phone: driver?.driver?.phone || driver?.phone || null,
                  email: driver?.driver?.email || driver?.email || null,
                  fullDriverData: driver
                };
                driverLocations.push(driverLocation);
                console.log('✅ Added driver location:', driverLocation);
              } else {
                console.log(`❌ Driver ${index} has no valid coordinates. Available fields:`, {
                  driver_lat: driver?.driver_lat,
                  driver_long: driver?.driver_long,
                  lat: driver?.lat,
                  latitude: driver?.latitude,
                  lng: driver?.lng,
                  longitude: driver?.longitude,
                  driverLat: driver?.driver?.lat,
                  driverLng: driver?.driver?.lng,
                  locationLat: driver?.location?.lat,
                  locationLng: driver?.location?.lng,
                });
              }
            });
            
            console.log('Total processed locations:', driverLocations.length);
            console.log('All processed locations:', driverLocations);
            
            if (driverLocations.length === 0) {
              console.log('⚠️ No valid coordinates found in drivers. Showing message.');
              // Still set coordinates to empty array but show message
              setCoordinates([]);
              setNoDrivers(true);
              return;
            }
            
            // Sort locations based on distance from current location if current location is available
            let sortedLocations = driverLocations;
            if (currentLat && currentLong) {
              sortedLocations = driverLocations.sort((a, b) => {
                const distanceA = getDistance(currentLat, currentLong, a.latitude, a.longitude);
                const distanceB = getDistance(currentLat, currentLong, b.latitude, b.longitude);
                return distanceA - distanceB;
              });
              console.log('Sorted locations by distance');
            } else {
              console.log('Current location not available, using unsorted locations');
            }
            
            console.log('Setting coordinates:', sortedLocations);
            setCoordinates(sortedLocations);
            setNoDrivers(false);
          } else {
            setIsLoading(false);
            setNoDrivers(true);
          }
        })
        .catch(e => {
          console.log(`Driver fetch error:`, e);
          console.log('Error response:', e.response?.data);
          setIsLoading(false);
          setNoDrivers(true);
        });
    });
  }

  useEffect(() => {
    console.log('Component mounted, fetching driver details...');
    fetchDriverDetails()
  }, []);

  // Add useFocusEffect to refetch when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('Screen focused, refetching driver details...');
      fetchDriverDetails()
    }, [])
  );

  if (isLoading) {
    console.log('Showing loader...');
    return (
      <Loader />
    )
  }

  console.log('Render - noDrivers:', noDrivers);
  console.log('Render - coordinates length:', coordinates.length);
  console.log('Render - initialPosition:', initialPosition);

  const handleGetDirections = (destinationLat, destinationLong) => {
    console.log(initialPosition, 'Current position for directions')
    console.log(destinationLat, destinationLong, "Destination coordinates")
    const data = {
      source: initialPosition,
      destination: {
        latitude: destinationLat,
        longitude: destinationLong
      },
      params: [
        {
          key: "travelmode",
          value: "driving"
        },
        {
          key: "dir_action",
          value: "navigate"
        }
      ],
    }
    getDirections(data)
  }

  const makeCall = (phoneNumber) => {
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    } else {
      Alert.alert('Phone number not available');
    }
  };

  const onCarouselItemChange = index => {
    let location = coordinates[index];
    _map.current.animateToRegion({
      latitude: location.latitude,
      longitude: location.longitude,
      latitudeDelta: 0.09,
      longitudeDelta: 0.035
    });
    if (markers[index]) {
      markers[index].showCallout();
    }
  };

  const onMarkerPressed = (location, index) => {
    _map.current.animateToRegion({
      latitude: location.latitude,
      longitude: location.longitude,
      latitudeDelta: 0.09,
      longitudeDelta: 0.035
    });
    _carousel.current.snapToItem(index);
  };

  const renderCarouselItem = ({ item }) => (
    <View style={styles.table}>
      <View style={styles.tableRow1}>
        <View style={styles.cellmain}>
          <Text style={styles.tableHeader1}>Driver Name : </Text>
          <Text style={styles.tableHeader2}>{item.name}</Text>
        </View>
      </View>
      
      <View style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: StyleSheet.hairlineWidth, marginHorizontal: 10, marginBottom: 10 }} />
      
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ color: '#339999', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(1.7), marginRight: 2 }}>
            Rating:
          </Text>
          <View style={{ marginHorizontal: -8, transform: [{ scaleX: 0.85 }] }}>
            <StarRating
              disabled={true}
              maxStars={5}
              rating={item.rating || 0}
              starSize={18}
              fullStarColor={'#FFCB45'}
              starSpacing={1}
            />
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image source={pointerImg} style={styles.iconImage} tintColor={'#3F709E'} />
          <Text style={{ color: '#3F709E', fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(1.7),width: responsiveWidth(20) }}>
            {(getDistanceFromLocation({ lat: currentLat, lng: currentLong }, { lat: item.latitude, lng: item.longitude })).toFixed(2)} KM Away
          </Text>
        </View>
      </View>
      
      <View style={{ justifyContent: 'center', padding: 10, marginBottom: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
          <Image source={addressImg} style={{ width: 15, height: 15, marginRight: 8 }} tintColor={'#339999'} />
          <Text style={{ color: '#949494', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(1.7), flex: 1 }} numberOfLines={2} ellipsizeMode='tail'>
            {item.address}
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 10, marginBottom: 1 }}>
        {item.phone && (
          <TouchableOpacity 
            onPress={() => makeCall(item.phone)}
            style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}
          >
            <Image source={callIconImg} style={{ width: 15, height: 15, marginRight: 8 }} tintColor={'#339999'} />
            <Text style={styles.detailsHeader}>Phone: <Text style={styles.detailsValue}>{item.phone}</Text></Text>
          </TouchableOpacity>
        )}
        {item.email && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Image source={emailImg} style={{ width: 15, height: 15, marginRight: 8 }} tintColor={'#339999'} />
            <Text style={styles.detailsHeader}>Email: <Text style={styles.detailsValue}>{item.email}</Text></Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <CustomHeader
        commingFrom={'All Drivers Map'}
        title={'All Drivers'}
        onPress={() => navigation.goBack()}
        onPressProfile={() => navigation.navigate('Profile')}
      />
      
      {noDrivers && (
        <View style={{justifyContent:'center',alignItems:'center',flex:1}}>
          <Text style={{ color: '#339999', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(3), textAlign: 'center' }}>
            {allDriverList.length > 0 ? 'No drivers with location data' : 'No drivers found'}
          </Text>
          <Text style={{ color: '#666', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(1.5), textAlign: 'center', marginTop: 10 }}>
            Debug: Drivers count: {allDriverList.length}
          </Text>
          <Text style={{ color: '#666', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(1.5), textAlign: 'center' }}>
            Coordinates count: {coordinates.length}
          </Text>
          {allDriverList.length > 0 && (
            <Text style={{ color: '#999', fontFamily: 'Outfit-Regular', fontSize: responsiveFontSize(1.3), textAlign: 'center', marginTop: 20, paddingHorizontal: 20 }}>
              Drivers are available but location coordinates are missing. Please check the console logs for details.
            </Text>
          )}
        </View>
      )}
      
      {!noDrivers && coordinates.length > 0 && (
        <>
          <MapView
            provider={PROVIDER_GOOGLE}
            ref={_map}
            showsUserLocation={true}
            style={styles.map}
            initialRegion={initialPosition}
          >
            <Circle
              center={initialPosition}
              radius={200}
              fillColor={'rgba(200, 300, 200, 0.5)'}
            />
            
            {coordinates.map((marker, index) => (
              <Marker
                key={marker.id}
                ref={ref => (markers[index] = ref)}
                onPress={() => onMarkerPressed(marker, index)}
                coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
                image={drivermarkerImg}
              >
                <Callout>
                  <View style={{ minWidth: 200 }}>
                    <Text style={{ fontSize: 16, fontFamily: 'Outfit-Medium', color: '#2F2F2F', textAlign: 'center' }}>
                      {marker.name}
                    </Text>
                    <Text style={{ fontSize: 14, fontFamily: 'Outfit-Regular', color: '#666', textAlign: 'center' }}>
                      Rating: {marker.rating || 0}/5
                    </Text>
                    <Text style={{ fontSize: 14, fontFamily: 'Outfit-Medium', color: '#2F2F2F', textAlign: 'center' }}>
                      {(getDistanceFromLocation({ lat: currentLat, lng: currentLong }, { lat: marker.latitude, lng: marker.longitude })).toFixed(2)}km away
                    </Text>
                  </View>
                </Callout>
              </Marker>
            ))}
          </MapView>
          
          <Carousel
            ref={_carousel}
            data={coordinates}
            containerCustomStyle={styles.carousel}
            renderItem={renderCarouselItem}
            sliderWidth={Dimensions.get('window').width}
            itemWidth={300}
            removeClippedSubviews={false}
            onSnapToItem={index => onCarouselItemChange(index)}
          />
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject
  },
  map: {
    flex: 1
  },
  carousel: {
    position: 'absolute',
    bottom: 0,
    marginBottom: 48
  },
  table: {
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    width: responsiveWidth(78),
    height: responsiveHeight(28),
    borderRadius: 10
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
    fontSize: responsiveFontSize(1.7),
    textAlign: 'left',
  },
  tableHeader2: {
    color: '#949494',
    fontFamily: 'Poppins-Medium',
    fontSize: responsiveFontSize(1.7),
    textAlign: 'left',
    fontWeight: 'bold',
  },
  detailsHeader: {
    color: '#339999',
    fontFamily: 'Outfit-Medium',
    fontSize: responsiveFontSize(1.6),
    marginBottom: 3
  },
  detailsValue: {
    color: '#949494',
    fontFamily: 'Outfit-Regular',
    fontSize: responsiveFontSize(1.6),
  },
});

export default MapForAllDrivers;

