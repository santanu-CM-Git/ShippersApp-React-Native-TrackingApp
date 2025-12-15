import React, { useState, useContext, useEffect, useMemo, useRef } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert, Image, TouchableOpacity, KeyboardAvoidingView, Platform, PermissionsAndroid } from 'react-native'
import CheckBox from '@react-native-community/checkbox'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { Dropdown } from 'react-native-element-dropdown';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import { TextInput, LongPressGestureHandler, State } from 'react-native-gesture-handler'
import { crossIconImg, dateIconImg, deleteImg, editImg, mappinImg, phoneImg, plus, pointerImg, searchImg, uploadImg, userPhoto } from '../utils/Images'
import CustomHeader from '../components/CustomHeader'
import CustomButton from '../components/CustomButton'
import InputField from '../components/InputField';
import { AuthContext } from '../context/AuthContext';
import { useHeaderHeight } from "@react-navigation/elements";
import Loader from '../utils/Loader';
import { API_URL, GOOGLE_MAP_KEY, GOOGLE_MAP_KEY_ANDROID, GOOGLE_MAP_KEY_IOS } from '@env'
import axios from 'axios';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from 'react-native-toast-message';
import RadioGroup from 'react-native-radio-buttons-group';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import RNDateTimePicker from '@react-native-community/datetimepicker'
import moment from "moment"
import Modal from "react-native-modal";
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCurrentLocation, locationPermission } from '../helper/helperFunction';
import GetLocation from 'react-native-get-location';

const AddShippingDetails = ({ route }) => {
    const navigation = useNavigation();
    const autocompleteRef = useRef(null);
    const isMountedRef = useRef(true);

    const { userInfo } = useContext(AuthContext);
    const [value, setValue] = useState(null);
    const [isFocus, setIsFocus] = useState(false);
    const [isLoading, setIsLoading] = useState(false)
    const [firstname, setFirstname] = useState('');
    const [firstNameError, setFirstNameError] = useState('');
    const [shipperPhoneno, setShipperPhoneNo] = useState('')
    const [sendername, setSendername] = useState('');
    const [sendernameError, setsendernameError] = useState('');
    const [senderphoneno, setSenderPhoneno] = useState('');
    const [senderphonenoError, setsenderPhonenoError] = useState('');
    const [recipientname, setRecipientname] = useState('');
    const [recipientnameError, setrecipientnameError] = useState('');
    const [loaddesc, setloaddesc] = useState('');
    const [loaddescError, setloaddescError] = useState('');
    const [loadcashvalue, setLoadcashvalue] = useState('');
    const [loadcashvalueError, setloadcashvalueError] = useState('');
    const [locationpickup, setLocationpickup] = useState('')
    const [locationpickupLat, setLocationpickupLat] = useState('')
    const [locationpickupLong, setLocationpickupLong] = useState('')
    const [locationpickupError, setLocationpickupError] = useState('')
    const [isPickupCurrentLocation, setIsPickupCurrentLocation] = useState(false)

    const [locationdelivery, setLocationdelivery] = useState('')
    const [locationdeliveryLat, setLocationdeliveryLat] = useState('')
    const [locationdeliveryLong, setLocationdeliveryLong] = useState('')
    const [locationdeliveryError, setLocationdeliveryError] = useState('')
    const [isDeliveryCurrentLocation, setIsDeliveryCurrentLocation] = useState(false)

    const [cargovalue, setCargoValue] = useState(null);
    const [isCargoFocus, setCargoIsFocus] = useState(false);

    const [vehiclevalue, setVehicleValue] = useState(null);
    const [isVehicleFocus, setVehicleIsFocus] = useState(false);

    const [weight, setWeight] = useState('')
    const [weightError, setWeightError] = useState('')
    const [length, setLength] = useState('')
    const [width, setWidth] = useState('')
    const [height, setHeight] = useState('0')
    const [dimensionsError, setDimensionsError] = useState('')

    const MIN_DATE = new Date(1930, 0, 1)
    const MAX_DATE = new Date()
    const [pickupdate, setpickupDate] = useState('DD-MM-YYYY')
    const [selectedpickup, setSelectedpickup] = useState(MAX_DATE)
    const [openpickup, setpickupOpen] = useState(false)
    const [pickupdateError, setpickupdateError] = useState('')

    const [deliverydate, setdeliveryDate] = useState('DD-MM-YYYY')
    const [selecteddelivery, setSelecteddelivery] = useState(MAX_DATE)
    const [opendelivery, setdeliveryOpen] = useState(false)
    const [deliverydateError, setdeliveryError] = useState('')

    // Pickup and Delivery Time states
    const [pickupTime, setPickupTime] = useState('HH:mm')
    const [selectedPickupTime, setSelectedPickupTime] = useState(new Date())
    const [openPickupTime, setOpenPickupTime] = useState(false)
    const [pickupTimeError, setPickupTimeError] = useState('')

    const [deliveryTime, setDeliveryTime] = useState('HH:mm')
    const [selectedDeliveryTime, setSelectedDeliveryTime] = useState(new Date())
    const [openDeliveryTime, setOpenDeliveryTime] = useState(false)
    const [deliveryTimeError, setDeliveryTimeError] = useState('')


    const [LoadPhoto, setLoadPhoto] = useState(null);
    const [LoadPhotoError, setLoadPhotoError] = useState('')


    const [pickedDocument, setPickedDocument] = useState(null);
    const [imageFile, setImageFile] = useState(null);

    const [selectedId1, setSelectedId1] = useState('1');
    const [selectedId2, setSelectedId2] = useState('1');
    const [selectedId3, setSelectedId3] = useState('1');
    const [deliveryTypeError, setDeliveryTypeError] = useState('');

    const [isModalVisible, setModalVisible] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [locationType, setLocationType] = useState(null); // 'pickup' or 'delivery'
    const [shippingRate, setShippingRate] = useState(null);
    const [isCalculatingRate, setIsCalculatingRate] = useState(false);

    const headerHeight = useHeaderHeight();

    const radioButtons1 = useMemo(() => ([
        {
            id: '1',
            label: 'For Myself',
            value: 'For Myself',
            labelStyle: {
                color: '#716E6E'
            },
            borderColor: '#716E6E',
            color: '#716E6E',
            size: 20,

        },
        {
            id: '2',
            label: 'For Others',
            value: 'For Others',
            labelStyle: {
                color: '#716E6E'
            },
            borderColor: '#716E6E',
            color: '#716E6E',
            size: 20,
        },
    ]), []);
    const radioButtons2 = useMemo(() => ([
        {
            id: '1',
            label: 'Upfront 30% and 70% after pick up',
            value: 'Upfront 30% and 70% after pick up',
            labelStyle: {
                color: '#716E6E'
            },
            borderColor: '#716E6E',
            color: '#716E6E',
            size: 20,

        }
    ]), []);
    const radioButtons3 = useMemo(() => ([
        {
            id: '1',
            label: 'Standard',
            value: 'Standard',
            labelStyle: {
                color: '#716E6E'
            },
            borderColor: '#716E6E',
            color: '#716E6E',
            size: 20,
        },
        {
            id: '2',
            label: 'Express',
            value: 'Express',
            labelStyle: {
                color: '#716E6E'
            },
            borderColor: '#716E6E',
            color: '#716E6E',
            size: 20,
        },
    ]), []);

    const [dataCargo, setdataCargo] = useState([])

    const [dataVehicle, setdataVehicle] = useState([])

    // Pickup Region, Territory, Area states
    const [pickupRegion, setPickupRegion] = useState(null);
    const [pickupRegionError, setPickupRegionError] = useState('');
    const [pickupTerritory, setPickupTerritory] = useState(null);
    const [pickupTerritoryError, setPickupTerritoryError] = useState('');
    const [pickupArea, setPickupArea] = useState(null);
    const [pickupAreaError, setPickupAreaError] = useState('');
    const [pickupRegionsData, setPickupRegionsData] = useState([]);
    const [pickupTerritoriesData, setPickupTerritoriesData] = useState([]);
    const [pickupAreasData, setPickupAreasData] = useState([]);
    const [isPickupRegionFocus, setIsPickupRegionFocus] = useState(false);
    const [isPickupTerritoryFocus, setIsPickupTerritoryFocus] = useState(false);
    const [isPickupAreaFocus, setIsPickupAreaFocus] = useState(false);

    // Delivery Region, Territory, Area states
    const [deliveryRegion, setDeliveryRegion] = useState(null);
    const [deliveryRegionError, setDeliveryRegionError] = useState('');
    const [deliveryTerritory, setDeliveryTerritory] = useState(null);
    const [deliveryTerritoryError, setDeliveryTerritoryError] = useState('');
    const [deliveryArea, setDeliveryArea] = useState(null);
    const [deliveryAreaError, setDeliveryAreaError] = useState('');
    const [deliveryRegionsData, setDeliveryRegionsData] = useState([]);
    const [deliveryTerritoriesData, setDeliveryTerritoriesData] = useState([]);
    const [deliveryAreasData, setDeliveryAreasData] = useState([]);
    const [isDeliveryRegionFocus, setIsDeliveryRegionFocus] = useState(false);
    const [isDeliveryTerritoryFocus, setIsDeliveryTerritoryFocus] = useState(false);
    const [isDeliveryAreaFocus, setIsDeliveryAreaFocus] = useState(false);

    const fetchCargoType = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            axios.get(`${API_URL}/api/driver/cargo-list`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    let userInfo = res.data.response.records;
                    console.log(userInfo, 'cargo-list')
                    const formattedData = userInfo.map(item => ({
                        label: item.name,
                        value: item.id
                    }));
                    setdataCargo(formattedData)
                    setIsLoading(false);
                })
                .catch(e => {
                    console.log(`User fetch error ${e}`)
                });
        });
    }

    const fetchVehicleType = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            console.log('usertoken', usertoken)
            axios.get(`${API_URL}/api/driver/vehicle-list`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    let userInfo = res.data.response.records;
                    console.log(userInfo, 'vehicle-list')
                    const formattedData = userInfo.map(item => ({
                        label: item.name,
                        value: item.name
                    }));
                    setdataVehicle(formattedData)
                    setIsLoading(false);
                })
                .catch(e => {
                    console.log(`User fetch error ${e}`)
                });
        });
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
                    const name = userInfo?.name;
                    const nameParts = name.split(" ");
                    const firstName = nameParts[0];
                    const lastName = nameParts.slice(1).join(" ");
                    setFirstname(name)
                    setShipperPhoneNo(userInfo?.phone)
                    setIsLoading(false);
                })
                .catch(e => {
                    console.log(`User fetch error ${e}`)
                });
        });
    }

    // Fetch Regions
    const fetchRegions = () => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            axios.get(`${API_URL}/api/regions`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    console.log('Regions API response:', JSON.stringify(res.data, null, 2));
                    // Check multiple possible response structures
                    let regionsData = null;
                    if (res.data.status === 'success' && res.data.data) {
                        regionsData = res.data.data;
                    } else if (res.data.response && res.data.response.records) {
                        regionsData = res.data.response.records;
                    } else if (res.data.data) {
                        regionsData = res.data.data;
                    } else if (Array.isArray(res.data)) {
                        regionsData = res.data;
                    }
                    
                    if (regionsData && Array.isArray(regionsData) && regionsData.length > 0) {
                        const formattedData = regionsData.map(item => ({
                            label: item.name,
                            value: item.id.toString()
                        }));
                        console.log('Formatted regions data:', formattedData);
                        setPickupRegionsData(formattedData);
                        setDeliveryRegionsData(formattedData);
                    } else {
                        console.log('No regions data found in response');
                    }
                })
                .catch(e => {
                    console.log(`Regions fetch error:`, e);
                    console.log(`Regions fetch error response:`, e.response?.data);
                });
        });
    }

    // Fetch Territories for a region
    const fetchTerritories = (regionId, type) => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            console.log(`Fetching territories for region ${regionId}, type: ${type}`);
            axios.get(`${API_URL}/api/regions/${regionId}/territories`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    console.log('Territories API response:', JSON.stringify(res.data, null, 2));
                    // Check multiple possible response structures
                    let territoriesData = null;
                    if (res.data.status === 'success' && res.data.data) {
                        territoriesData = res.data.data;
                    } else if (res.data.response && res.data.response.records) {
                        territoriesData = res.data.response.records;
                    } else if (res.data.data) {
                        territoriesData = res.data.data;
                    } else if (Array.isArray(res.data)) {
                        territoriesData = res.data;
                    }
                    
                    if (territoriesData && Array.isArray(territoriesData) && territoriesData.length > 0) {
                        const formattedData = territoriesData.map(item => ({
                            label: item.territory_name || item.name,
                            value: item.id.toString()
                        }));
                        console.log('Formatted territories data:', formattedData);
                        if (type === 'pickup') {
                            setPickupTerritoriesData(formattedData);
                        } else {
                            setDeliveryTerritoriesData(formattedData);
                        }
                    } else {
                        console.log('No territories data found in response');
                        if (type === 'pickup') {
                            setPickupTerritoriesData([]);
                        } else {
                            setDeliveryTerritoriesData([]);
                        }
                    }
                })
                .catch(e => {
                    console.log(`Territories fetch error:`, e);
                    console.log(`Territories fetch error response:`, e.response?.data);
                    if (type === 'pickup') {
                        setPickupTerritoriesData([]);
                    } else {
                        setDeliveryTerritoriesData([]);
                    }
                });
        });
    }

    // Fetch Areas for a territory
    const fetchAreas = (territoryId, type) => {
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            console.log(`Fetching areas for territory ${territoryId}, type: ${type}`);
            axios.get(`${API_URL}/api/territories/${territoryId}/areas`, {
                headers: {
                    "Authorization": 'Bearer ' + usertoken,
                    "Content-Type": 'application/json'
                },
            })
                .then(res => {
                    console.log('Areas API response:', JSON.stringify(res.data, null, 2));
                    // Check multiple possible response structures
                    let areasData = null;
                    if (res.data.status === 'success' && res.data.data) {
                        areasData = res.data.data;
                    } else if (res.data.response && res.data.response.records) {
                        areasData = res.data.response.records;
                    } else if (res.data.data) {
                        areasData = res.data.data;
                    } else if (Array.isArray(res.data)) {
                        areasData = res.data;
                    }
                    
                    if (areasData && Array.isArray(areasData) && areasData.length > 0) {
                        const formattedData = areasData.map(item => ({
                            label: item.area_name || item.name,
                            value: item.id.toString()
                        }));
                        console.log('Formatted areas data:', formattedData);
                        if (type === 'pickup') {
                            setPickupAreasData(formattedData);
                        } else {
                            setDeliveryAreasData(formattedData);
                        }
                    } else {
                        console.log('No areas data found in response');
                        if (type === 'pickup') {
                            setPickupAreasData([]);
                        } else {
                            setDeliveryAreasData([]);
                        }
                    }
                })
                .catch(e => {
                    console.log(`Areas fetch error:`, e);
                    console.log(`Areas fetch error response:`, e.response?.data);
                    if (type === 'pickup') {
                        setPickupAreasData([]);
                    } else {
                        setDeliveryAreasData([]);
                    }
                });
        });
    }

    useEffect(() => {
        fetchCargoType()
        fetchVehicleType()
        fetchProfileDetails()
        fetchRegions()
        
        return () => {
            isMountedRef.current = false;
        };
    }, [])

    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: 'Camera Permission',
                        message: 'This app needs access to your camera to take photos.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true; // iOS permissions are handled automatically
    };

    const showImagePickerOptions = () => {
        Alert.alert(
            'Select Image',
            'Choose an option to select image',
            [
                {
                    text: 'Camera',
                    onPress: () => openCamera(),
                },
                {
                    text: 'Gallery',
                    onPress: () => openGallery(),
                },
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
            ],
            { cancelable: true }
        );
    };

    const openCamera = async () => {
        const hasPermission = await requestCameraPermission();
        
        if (!hasPermission) {
            Alert.alert(
                'Permission Required',
                'Camera permission is required to take photos. Please enable it in your device settings.',
                [{ text: 'OK' }]
            );
            return;
        }

        const options = {
            mediaType: 'photo',
            includeBase64: false,
            maxHeight: 2000,
            maxWidth: 2000,
        };

        launchCamera(options, (response) => {
            if (response.didCancel) {
                console.log('Camera was cancelled');
                return;
            }
            
            if (response.errorMessage) {
                console.error('Camera Error: ', response.errorMessage);
                Alert.alert(
                    'Camera Error',
                    'Unable to open camera. Please try again.',
                    [{ text: 'OK' }]
                );
                return;
            }

            if (response.assets && response.assets.length > 0) {
                handleImageSelection(response.assets[0]);
            }
        });
    };

    const openGallery = () => {
        const options = {
            mediaType: 'photo',
            includeBase64: false,
            maxHeight: 2000,
            maxWidth: 2000,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel) {
                console.log('Gallery was cancelled');
                return;
            }
            
            if (response.errorMessage) {
                console.error('Gallery Error: ', response.errorMessage);
                return;
            }

            if (response.assets && response.assets.length > 0) {
                handleImageSelection(response.assets[0]);
            }
        });
    };

    const handleImageSelection = (pickedImage) => {
        console.log('URI: ', pickedImage.uri);
        console.log('Type: ', pickedImage.type);
        console.log('Name: ', pickedImage.fileName);
        console.log('Size: ', pickedImage.fileSize);

        setPickedDocument(pickedImage);
        setLoadPhoto(pickedImage);
    };

    const pickDocument = () => {
        showImagePickerOptions();
    };

    // Function to clear current location and show autocomplete
    const clearPickupCurrentLocation = () => {
        setLocationpickup('');
        setLocationpickupLat('');
        setLocationpickupLong('');
        setIsPickupCurrentLocation(false);
    };

    const clearDeliveryCurrentLocation = () => {
        setLocationdelivery('');
        setLocationdeliveryLat('');
        setLocationdeliveryLong('');
        setIsDeliveryCurrentLocation(false);
    };

    // Function to reverse geocode coordinates to address with retry logic
    const reverseGeocode = async (latitude, longitude, retryCount = 0) => {
        const MAX_RETRIES = 2;
        const RETRY_DELAY = 1000; // 1 second
        
        try {
            if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
                console.log('Invalid coordinates for reverse geocode:', latitude, longitude);
                throw new Error('Invalid coordinates provided for reverse geocoding');
            }
            
            const apiKey = Platform.OS == 'android' ? GOOGLE_MAP_KEY_ANDROID : GOOGLE_MAP_KEY_IOS;
            if (!apiKey) {
                console.log('Google Maps API key not found');
                throw new Error('Google Maps API key is not configured. Please contact support.');
            }

            console.log('API Key: ', apiKey);
            console.log('Latitude: ', latitude);
            console.log('Longitude: ', longitude);
            const response = await axios.get(
                `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`,
                { 
                    timeout: 20000, // Increased timeout to 20 seconds
                    headers: {
                        'Accept': 'application/json',
                    }
                }
            );
            
            // Check for API errors in response
            if (response.data && response.data.status) {
                const status = response.data.status;
                if (status === 'ZERO_RESULTS') {
                    throw new Error('No address found for this location. Please try selecting a location manually.');
                } else if (status === 'OVER_QUERY_LIMIT') {
                    throw new Error('Google Maps API quota exceeded. Please try again later.');
                } else if (status === 'REQUEST_DENIED') {
                    throw new Error('Google Maps API request denied. Please check API key configuration.');
                } else if (status === 'INVALID_REQUEST') {
                    throw new Error('Invalid request to Google Maps API. Please try again.');
                } else if (status !== 'OK') {
                    throw new Error(`Google Maps API error: ${status}`);
                }
            }
            
            if (response.data && response.data.results && response.data.results.length > 0) {
                return response.data.results[0].formatted_address;
            }
            
            throw new Error('No address results returned from Google Maps API');
        } catch (error) {
            console.log('Reverse geocode error:', error);
            console.log('Error details:', {
                message: error.message,
                code: error.code,
                response: error.response?.status,
                isNetworkError: error.code === 'ERR_NETWORK' || error.message === 'Network Error'
            });
            
            // Check if it's a network error that we should retry
            const isNetworkError = error.code === 'ERR_NETWORK' || 
                                 error.message === 'Network Error' ||
                                 error.message?.toLowerCase().includes('network error') ||
                                 (!error.response && error.request);
            
            // Retry logic for network errors
            if (isNetworkError && retryCount < MAX_RETRIES) {
                console.log(`Retrying reverse geocode (attempt ${retryCount + 1}/${MAX_RETRIES})...`);
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (retryCount + 1)));
                return reverseGeocode(latitude, longitude, retryCount + 1);
            }
            
            if (error.response) {
                console.log('Error response:', error.response.data);
                // If it's an axios error with response, check the status
                if (error.response.status === 403) {
                    throw new Error('Google Maps API access denied. Please check API key permissions.');
                } else if (error.response.status === 429) {
                    throw new Error('Too many requests to Google Maps API. Please try again later.');
                }
            }
            
            // Handle network errors specifically
            if (isNetworkError) {
                throw new Error('Network connection failed. Please check your internet connection and try again.');
            }
            
            // If error already has a message (from our throws above), re-throw it
            if (error.message && !error.message.includes('timeout') && !error.message.includes('Network')) {
                throw error;
            }
            
            // Handle timeout errors
            if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                throw new Error('Request timeout. Please check your internet connection and try again.');
            }
            
            throw new Error('Failed to get address from location. Please try again.');
        }
    };

    // Function to get current location and set it to pickup or delivery
    const getCurrentLocationForField = async (type) => {
        try {
            setIsGettingLocation(true);
            setLocationType(type);
            
            // Get current location - GetLocation handles permissions internally
            let location;
            try {
                // Use GetLocation which handles permissions internally
                location = await GetLocation.getCurrentPosition({
                    enableHighAccuracy: true,
                    timeout: 15000,
                });
            } catch (getLocationError) {
                console.log('GetLocation failed, trying getCurrentLocation:', getLocationError);
                // Fallback: request permission first, then use getCurrentLocation
                try {
                    await locationPermission();
                    location = await getCurrentLocation();
                } catch (error) {
                    console.log('getCurrentLocation also failed:', error);
                    const errorMessage = error.message || error;
                    if (errorMessage.includes('Permission') || errorMessage.includes('permission')) {
                        throw new Error('Location permission denied. Please enable location permissions in your device settings.');
                    }
                    throw new Error('Failed to get location. Please ensure location services are enabled.');
                }
            }
            
            if (!location || (location.latitude === undefined) || (location.longitude === undefined)) {
                throw new Error('Invalid location data received');
            }
            
            const { latitude, longitude } = location;
            
            // Reverse geocode to get address
            const address = await reverseGeocode(latitude, longitude);
            
            if (!address) {
                throw new Error('Could not get address for current location');
            }
            
            // Only update state if component is still mounted
            if (isMountedRef.current) {
                if (type === 'pickup') {
                    setLocationpickup(address);
                    setLocationpickupLat(latitude.toString());
                    setLocationpickupLong(longitude.toString());
                    setLocationpickupError('');
                    setIsPickupCurrentLocation(true); // Mark as current location
                } else if (type === 'delivery') {
                    setLocationdelivery(address);
                    setLocationdeliveryLat(latitude.toString());
                    setLocationdeliveryLong(longitude.toString());
                    setLocationdeliveryError('');
                    setIsDeliveryCurrentLocation(true); // Mark as current location
                }
                
                Toast.show({
                    type: 'success',
                    text1: 'Location Updated',
                    text2: 'Current location has been set',
                    position: 'top',
                    topOffset: Platform.OS == 'ios' ? 55 : 20
                });
            }
        } catch (error) {
            console.log('Get current location error:', error);
            // Only show alert if component is still mounted
            if (isMountedRef.current) {
                const errorMessage = error.message || 'Unable to get your current location. Please make sure location services are enabled and try again.';
                Alert.alert(
                    'Location Error',
                    errorMessage,
                    [{ text: 'OK' }]
                );
            }
        } finally {
            // Only update state if component is still mounted
            if (isMountedRef.current) {
                setIsGettingLocation(false);
                setLocationType(null);
            }
        }
    };


    const updateProfile = () => {
        if (selectedId1 == '1') {
            if (!locationpickup) {
                setLocationpickupError('Please choose pickup location')
            } else if (!pickupRegion) {
                setPickupRegionError('Please select pickup region')
            } else if (!pickupTerritory) {
                setPickupTerritoryError('Please select pickup territory')
            } else if (!pickupArea) {
                setPickupAreaError('Please select pickup area')
            } else if (!recipientname) {
                setrecipientnameError('Please enter recipient name')
            } else if (!locationdelivery) {
                setLocationdeliveryError('Please choose delivery location')
            } else if (!deliveryRegion) {
                setDeliveryRegionError('Please select delivery region')
            } else if (!deliveryTerritory) {
                setDeliveryTerritoryError('Please select delivery territory')
            } else if (!deliveryArea) {
                setDeliveryAreaError('Please select delivery area')
            } else if (!loaddesc) {
                setloaddescError('Please enter load description')
            } else if (!weight) {
                setWeightError('Please enter weight')
            } else if (!length) {
                setDimensionsError('Please enter Dimensions')
            } else if (!width) {
                setDimensionsError('Please enter Dimensions')
            } else if (!height) {
                setDimensionsError('Please enter Dimensions')
            } else if (pickupdate == 'DD-MM-YYYY') {
                setpickupdateError('Please enter Pickup date')
            } else if (pickupTime == 'HH:mm') {
                setPickupTimeError('Please enter Pickup time')
            } else if (deliverydate == 'DD-MM-YYYY') {
                setdeliveryError('Please enter Delivery date')
            } else if (deliveryTime == 'HH:mm') {
                setDeliveryTimeError('Please enter Delivery time')
            } else if (!selectedId3) {
                setDeliveryTypeError('Please select delivery type')
            } else if (!loadcashvalue) {
                setloadcashvalueError('Please enter load cash value')
            } else {
                calculateShippingRate()
            }
        } else {
            if (!sendername) {
                setsendernameError('Please enter sender name')
            } else if (!senderphoneno) {
                setsenderPhonenoError('Please enter sender phone no')
            } else if (!locationpickup) {
                setLocationpickupError('Please choose pickup location')
            } else if (!pickupRegion) {
                setPickupRegionError('Please select pickup region')
            } else if (!pickupTerritory) {
                setPickupTerritoryError('Please select pickup territory')
            } else if (!pickupArea) {
                setPickupAreaError('Please select pickup area')
            } else if (!recipientname) {
                setrecipientnameError('Please enter recipient name')
            } else if (!locationdelivery) {
                setLocationdeliveryError('Please choose delivery location')
            } else if (!deliveryRegion) {
                setDeliveryRegionError('Please select delivery region')
            } else if (!deliveryTerritory) {
                setDeliveryTerritoryError('Please select delivery territory')
            } else if (!deliveryArea) {
                setDeliveryAreaError('Please select delivery area')
            } else if (!loaddesc) {
                setloaddescError('Please enter load description')
            } else if (!weight) {
                setWeightError('Please enter weight')
            } else if (!length) {
                setDimensionsError('Please enter Dimensions')
            } else if (!width) {
                setDimensionsError('Please enter Dimensions')
            } else if (pickupdate == 'DD-MM-YYYY') {
                setpickupdateError('Please enter Pickup date')
            } else if (pickupTime == 'HH:mm') {
                setPickupTimeError('Please enter Pickup time')
            } else if (deliverydate == 'DD-MM-YYYY') {
                setdeliveryError('Please enter Delivery date')
            } else if (deliveryTime == 'HH:mm') {
                setDeliveryTimeError('Please enter Delivery time')
            } else if (!selectedId3) {
                setDeliveryTypeError('Please select delivery type')
            } else if (!loadcashvalue) {
                setloadcashvalueError('Please enter load cash value')
            } else {
                calculateShippingRate()
            }
        }

    }

    const calculateShippingRate = async () => {
        try {
            setIsCalculatingRate(true);
            setShippingRate(null); // Reset previous rate
            AsyncStorage.getItem('userToken', (err, usertoken) => {
                const params = {
                    // pickup_lat: locationpickupLat,
                    // pickup_lng: locationpickupLong,
                    // drop_lat: locationdeliveryLat,
                    // drop_lng: locationdeliveryLong,
                    shipping_type: "shipper",
                    weight: parseInt(weight, 10),
                    region_id: parseInt(pickupRegion, 10),
                    pickup_area:parseInt(pickupArea, 10),
                    delivery_area:parseInt(deliveryArea, 10),
                    delivery_type: selectedId3 == '1' ? "Standard" : selectedId3 == '2' ? "Express" : "",
                };

                console.log('params', params);

                axios.post(`${API_URL}/api/driver/shipper-rate-calculation`, params, {
                    headers: {
                        //"Authorization": 'Bearer ' + usertoken,
                        "Content-Type": 'application/json'
                    },
                })
                    .then(res => {
                        console.log('Shipping rate response:', res.data);
                        if (res.data.response.status.code === 200) {
                            const rateData = res.data.response.records;
                            setShippingRate(rateData);
                            setIsCalculatingRate(false);
                            submitToModal(rateData);
                        } else {
                            setIsCalculatingRate(false);
                            Toast.show({
                                type: 'error',
                                text1: 'Error',
                                text2: res.data.response.status.message || 'Failed to calculate shipping rate'
                            });
                        }
                    })
                    .catch(e => {
                        console.log('Shipping rate calculation error:', e);
                        setIsCalculatingRate(false);
                        Toast.show({
                            type: 'error',
                            text1: 'Error',
                            text2: 'Failed to calculate shipping rate. Please try again.'
                        });
                    });
            });
        } catch (error) {
            console.log('Shipping rate calculation error:', error);
            setIsCalculatingRate(false);
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to calculate shipping rate. Please try again.'
            });
        }
    };

    const submitToModal = (rateData = null) => {
        console.log(selectedId1);
        
        // Find selected region, territory, and area names
        const selectedPickupRegion = pickupRegionsData.find(item => item.value === pickupRegion);
        const selectedPickupTerritory = pickupTerritoriesData.find(item => item.value === pickupTerritory);
        const selectedPickupArea = pickupAreasData.find(item => item.value === pickupArea);
        const selectedDeliveryRegion = deliveryRegionsData.find(item => item.value === deliveryRegion);
        const selectedDeliveryTerritory = deliveryTerritoriesData.find(item => item.value === deliveryTerritory);
        const selectedDeliveryArea = deliveryAreasData.find(item => item.value === deliveryArea);
        
        // Use rateData parameter if provided, otherwise fall back to state
        const shippingRateData = rateData || shippingRate;
        
        const option = {
            "shipping_for": selectedId1 == '1' ? "for_myself" : "for_others",
            "shipper_name": firstname,
            "shipper_phone_no": shipperPhoneno,
            "sender_name": sendername,
            "sender_phone_no": senderphoneno,
            "pickup_location": locationpickup,
            "pickup_lat": locationpickupLat,
            "pickup_lng": locationpickupLong,
            "pickup_region": pickupRegion,
            "pickup_region_name": selectedPickupRegion ? selectedPickupRegion.label : '',
            "pickup_territory": pickupTerritory,
            "pickup_territory_name": selectedPickupTerritory ? selectedPickupTerritory.label : '',
            "pickup_area": pickupArea,
            "pickup_area_name": selectedPickupArea ? selectedPickupArea.label : '',
            "recipient_name": recipientname,
            "delivery_location": locationdelivery,
            "delivery_lat": locationdeliveryLat,
            "delivery_lng": locationdeliveryLong,
            "delivery_region": deliveryRegion,
            "delivery_region_name": selectedDeliveryRegion ? selectedDeliveryRegion.label : '',
            "delivery_territory": deliveryTerritory,
            "delivery_territory_name": selectedDeliveryTerritory ? selectedDeliveryTerritory.label : '',
            "delivery_area": deliveryArea,
            "delivery_area_name": selectedDeliveryArea ? selectedDeliveryArea.label : '',
            "load_description": loaddesc,
            "cargo_type": cargovalue,
            "verhicle_type": vehiclevalue,
            "weight": weight,
            "dimension_l": length,
            "dimension_b": width,
            "dimension_h": height,
            "pickup_date": pickupdate,
            "pickup_time": pickupTime,
            "expected_delivery_date": deliverydate,
            "delivery_time": deliveryTime,
            "delivery_type": selectedId3 == '1' ? "Standard" : selectedId3 == '2' ? "Express" : "",
            "load_cache_value": loadcashvalue,
            "load_photo": LoadPhoto,
            "payment_term_options": selectedId2,
            "shipping_rate": shippingRateData

        }
        console.log('Modal data with shipping rate:', option);
        console.log('Shipping rate object:', shippingRateData);
        toggleModal(option)

    }

    const finalSubmit = () => {
        console.log(selectedId1);
        // const option = {
        //     "shipping_for": selectedId1 == '1' ? "for_myself" : "for_others",
        //     "shipper_name": firstname,
        //     "shipper_phone_no": shipperPhoneno,
        //     "sender_name": sendername,
        //     "sender_phone_no": senderphoneno,
        //     "pickup_location": locationpickup,
        //     "pickup_lat": locationpickupLat,
        //     "pickup_lng": locationpickupLong,
        //     "recipient_name": recipientname,
        //     "delivery_location": locationdelivery,
        //     "delivery_lat": locationdeliveryLat,
        //     "delivery_lng": locationdeliveryLong,
        //     "load_description": loaddesc,
        //     "cargo_type": cargovalue,
        //     "verhicle_type": vehiclevalue,
        //     "weight": weight,
        //     "dimension_l": length,
        //     "dimension_b": width,
        //     "dimension_h": height,
        //     "pickup_date": moment(pickupdate, "DD-MM-YYYY").format("YYYY-MM-DD"),
        //     "expected_delivery_date": moment(deliverydate, "DD-MM-YYYY").format("YYYY-MM-DD"),
        //     "load_cache_value": loadcashvalue,
        //     "load_photo": LoadPhoto,
        //     "payment_term_options": selectedId2

        // }
        // toggleModal(option)
        const formData = new FormData();

        formData.append("shipping_for", selectedId1 == '1' ? "for_myself" : "for_others");
        formData.append("shipper_name", selectedId1 == '2' ? "" : firstname);
        formData.append("shipper_phone_no", selectedId1 == '2' ? "" : shipperPhoneno);
        formData.append("sender_name", sendername);
        formData.append("sender_phone_no", senderphoneno);
        formData.append("pickup_location", locationpickup);
        formData.append("pickup_lat", locationpickupLat);
        formData.append("pickup_lng", locationpickupLong);
        formData.append("pickup_region", pickupRegion || "");
        formData.append("pickup_territory", pickupTerritory || "");
        formData.append("pickup_area", pickupArea || "");
        formData.append("recipient_name", recipientname);
        formData.append("delivery_location", locationdelivery);
        formData.append("delivery_lat", locationdeliveryLat);
        formData.append("delivery_lng", locationdeliveryLong);
        formData.append("delivery_region", deliveryRegion || "");
        formData.append("delivery_territory", deliveryTerritory || "");
        formData.append("delivery_area", deliveryArea || "");
        formData.append("load_description", loaddesc);
        formData.append("cargo_type", cargovalue);
        formData.append("verhicle_type", vehiclevalue);
        formData.append("weight", weight);
        formData.append("dimension_l", length);
        formData.append("dimension_b", width);
        formData.append("dimension_h", height);
        formData.append("pickup_date", moment(pickupdate, "DD-MM-YYYY").format("YYYY-MM-DD"));
        formData.append("pickup_time", pickupTime);
        formData.append("expected_delivery_date", moment(deliverydate, "DD-MM-YYYY").format("YYYY-MM-DD"));
        formData.append("delivery_time", deliveryTime);
        formData.append("delivery_type", selectedId3 == '1' ? "Standard" : selectedId3 == '2' ? "Express" : "");
        formData.append("load_cache_value", loadcashvalue);
        formData.append("payment_term_options", "Upfront 30% and 70% after pick up");
        // Add shipping rate price if available
        if (shippingRate && shippingRate.price) {
            formData.append("total_amount", shippingRate.price);
        } else if (modalData && modalData.shipping_rate && modalData.shipping_rate.price) {
            formData.append("total_amount", modalData.shipping_rate.price);
        }
        // formData.append("load_photo", {
        //     uri: LoadPhoto.uri,
        //     name: "photo.jpg",
        //     type: "image/jpeg"
        // });
        if (LoadPhoto != null) {
            formData.append("load_photo", {
                uri: LoadPhoto.uri,
                name: "photo.jpg",
                type: "image/jpeg"
            });
        } else {
            formData.append("load_photo", "");
        }

        console.log(formData);
        AsyncStorage.getItem('userToken', (err, usertoken) => {
            console.log(usertoken, 'usertoken')
            setIsLoading(true)
            axios.post(`${API_URL}/api/driver/shipper-upload-load-details`, formData, {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'multipart/form-data',
                    "Authorization": 'Bearer ' + usertoken,
                },
            })
                .then(res => {
                    console.log(res.data)
                    if (res.data.response.status.code === 200) {
                        setIsLoading(false)
                        setModalVisible(false);
                        Toast.show({
                            type: 'success',
                            text1: '',
                            text2: res.data.response.status.message,
                            position: 'top',
                            topOffset: Platform.OS == 'ios' ? 55 : 20
                        });
                        navigation.navigate('OrderScreen', { pageFrom: 'AcceptedShipping' })
                    } else {
                        Alert.alert('Oops..', res.data.response.status.message || "Something went wrong", [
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

    const toggleModal = (data = null) => {
        setModalData(data);
        setModalVisible(!isModalVisible);
    };

    const handleAndroidChange = (event, selectedDate) => {
        if (event.type === 'set') { // User clicked OK
            const formattedDate = moment(selectedDate).format('DD-MM-YYYY');
            setSelectedpickup(selectedDate);
            setpickupDate(formattedDate);
        }
        setpickupOpen(false); // Close the picker
    };

    const handleIOSChange = (event, selectedDate) => {
        if (selectedDate) {
            const formattedDate = moment(selectedDate).format('DD-MM-YYYY');
            setSelectedpickup(selectedDate);
            setpickupDate(formattedDate);
        }
    };

    const handleAndroidChange2 = (event, selectedDate) => {
        if (event.type === 'set') { // User clicked OK
            const formattedDate = moment(selectedDate).format('DD-MM-YYYY');
            setSelecteddelivery(selectedDate);
            setdeliveryDate(formattedDate);
        }
        setdeliveryOpen(false); // Close the picker
    };

    const handleIOSChange2 = (event, selectedDate) => {
        if (selectedDate) {
            const formattedDate = moment(selectedDate).format('DD-MM-YYYY');
            setSelecteddelivery(selectedDate);
            setdeliveryDate(formattedDate);
        }
    };

    // Add time picker handlers
    const handleAndroidPickupTime = (event, selectedTime) => {
        if (event.type === 'set') {
            const formattedTime = moment(selectedTime).format('HH:mm');
            setSelectedPickupTime(selectedTime);
            setPickupTime(formattedTime);
        }
        setOpenPickupTime(false);
    };
    const handleIOSPickupTime = (event, selectedTime) => {
        if (selectedTime) {
            const formattedTime = moment(selectedTime).format('HH:mm');
            setSelectedPickupTime(selectedTime);
            setPickupTime(formattedTime);
        }
    };
    const handleAndroidDeliveryTime = (event, selectedTime) => {
        if (event.type === 'set') {
            const formattedTime = moment(selectedTime).format('HH:mm');
            setSelectedDeliveryTime(selectedTime);
            setDeliveryTime(formattedTime);
        }
        setOpenDeliveryTime(false);
    };
    const handleIOSDeliveryTime = (event, selectedTime) => {
        if (selectedTime) {
            const formattedTime = moment(selectedTime).format('HH:mm');
            setSelectedDeliveryTime(selectedTime);
            setDeliveryTime(formattedTime);
        }
    };

    // Pickup Region change handler
    const handlePickupRegionChange = (item) => {
        setPickupRegion(item.value);
        setPickupRegionError('');
        // Clear dependent dropdowns
        setPickupTerritory(null);
        setPickupArea(null);
        setPickupTerritoriesData([]);
        setPickupAreasData([]);
        // Fetch territories for selected region
        fetchTerritories(item.value, 'pickup');
    };

    // Pickup Territory change handler
    const handlePickupTerritoryChange = (item) => {
        setPickupTerritory(item.value);
        setPickupTerritoryError('');
        // Clear dependent dropdown
        setPickupArea(null);
        setPickupAreasData([]);
        // Fetch areas for selected territory
        fetchAreas(item.value, 'pickup');
    };

    // Pickup Area change handler
    const handlePickupAreaChange = (item) => {
        setPickupArea(item.value);
        setPickupAreaError('');
    };

    // Delivery Region change handler
    const handleDeliveryRegionChange = (item) => {
        setDeliveryRegion(item.value);
        setDeliveryRegionError('');
        // Clear dependent dropdowns
        setDeliveryTerritory(null);
        setDeliveryArea(null);
        setDeliveryTerritoriesData([]);
        setDeliveryAreasData([]);
        // Fetch territories for selected region
        fetchTerritories(item.value, 'delivery');
    };

    // Delivery Territory change handler
    const handleDeliveryTerritoryChange = (item) => {
        setDeliveryTerritory(item.value);
        setDeliveryTerritoryError('');
        // Clear dependent dropdown
        setDeliveryArea(null);
        setDeliveryAreasData([]);
        // Fetch areas for selected territory
        fetchAreas(item.value, 'delivery');
    };

    // Delivery Area change handler
    const handleDeliveryAreaChange = (item) => {
        setDeliveryArea(item.value);
        setDeliveryAreaError('');
    };

    if (isLoading) {
        return (
            <Loader />
        )
    }
    return (
        <SafeAreaView style={styles.Container}>
            <CustomHeader commingFrom={'Add Shipping Details'} onPress={() => navigation.goBack()} title={'Add Shipping Details'} />
            {/* <KeyboardAwareScrollView> */}
            <ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={{ flexGrow: 1 }}>
                <View style={styles.textinputview}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Are you shipping for yourself or someone else?
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    <View style={{ marginBottom: responsiveHeight(2), marginLeft: -responsiveWidth(2.5) }}>
                        <RadioGroup
                            radioButtons={radioButtons1}
                            onPress={setSelectedId1}
                            selectedId={selectedId1}
                            layout='row'
                            containerStyle={{ flexWrap: 'wrap' }}
                        />
                    </View>
                    {selectedId1 == '1' ?
                        <>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text
                                    style={styles.header}>
                                    Shipper Name
                                </Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            <View style={styles.inputView}>
                                <InputField
                                    label={'Shipper Name'}
                                    keyboardType=" "
                                    value={firstname}
                                    //helperText={'Please enter lastname'}
                                    inputType={'nonedit'}
                                    onChangeText={(text) => setFirstname(text)}
                                />
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text
                                    style={styles.header}>
                                    Shipper Phone No
                                </Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            <View style={styles.inputView}>
                                <InputField
                                    label={'Shipper Phone No'}
                                    keyboardType=" "
                                    value={shipperPhoneno}
                                    //helperText={'Please enter lastname'}
                                    inputType={'nonedit'}
                                    onChangeText={(text) => setShipperPhoneNo(text)}
                                />
                            </View>
                        </>
                        :
                        <>

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text
                                    style={styles.header}>
                                    Sender Name
                                </Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            {sendernameError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{sendernameError}</Text> : <></>}
                            <View style={styles.inputView}>
                                <InputField
                                    label={'Enter Sender name'}
                                    keyboardType=" "
                                    value={sendername}
                                    //helperText={'Please enter lastname'}
                                    inputType={'others'}
                                    onChangeText={(text) => {
                                        setSendername(text)
                                        setsendernameError('')
                                    }}
                                />
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text
                                    style={styles.header}>
                                    Sender Phone No
                                </Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            {senderphonenoError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{senderphonenoError}</Text> : <></>}
                            <View style={styles.inputView}>
                                <InputField
                                    label={'Enter Sender name'}
                                    keyboardType=" "
                                    value={senderphoneno}
                                    //helperText={'Please enter lastname'}
                                    inputType={'others'}
                                    onChangeText={(text) => {
                                        setSenderPhoneno(text)
                                        setsenderPhonenoError('')
                                    }}
                                />
                            </View>
                        </>
                    }

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Pickup Location
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {locationpickupError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{locationpickupError}</Text> : <></>}
                    {isPickupCurrentLocation ? (
                        // Show location text with cross button when current location is set
                        <View style={[styles.inputView, { flex: 1, width: responsiveWidth(88), marginBottom: responsiveHeight(2), flexDirection: 'row', alignItems: 'center' }]} >
                            <View style={[styles.textInput, { flex: 1, justifyContent: 'center', paddingVertical: 0 }]}>
                                <Text style={styles.locationText} numberOfLines={2}>{locationpickup}</Text>
                            </View>
                            <TouchableOpacity 
                                onPress={clearPickupCurrentLocation}
                                style={styles.locationButton}
                            >
                                <Image 
                                    source={crossIconImg} 
                                    style={styles.crossIcon} 
                                />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        // Show autocomplete with location pointer button
                        <View style={[styles.inputView, { flex: 1, width: responsiveWidth(88), marginBottom: responsiveHeight(2), flexDirection: 'row', alignItems: 'center' }]} >
                            <View style={{ flex: 1 }}>
                                <GooglePlacesAutocomplete
                                    placeholder="Enter Pickup Location" 
                                    minLength={2}
                                    fetchDetails={true}
                                    onPress={(data, details = null) => {
                                        // 'details' is provided when fetchDetails = true
                                        console.log('Place data:', data);
                                        console.log('Place details:', details);
                                        setLocationpickup(details?.formatted_address);
                                        setLocationpickupLat(details?.geometry?.location?.lat)
                                        setLocationpickupLong(details?.geometry?.location?.lng)
                                        setLocationpickupError('')
                                        setIsPickupCurrentLocation(false); // Not current location, user selected from autocomplete
                                    }}
                                    onFail={error => console.log(error)}
                                    onNotFound={() => console.log('no results')}
                                    query={{
                                        key: Platform.OS == 'android' ? GOOGLE_MAP_KEY_ANDROID : GOOGLE_MAP_KEY_IOS,
                                        language: 'en', // language of the results
                                        components: 'country:gh',
                                    }}
                                    styles={{
                                        textInput: styles.textInput,
                                        listView: styles.listView,
                                        description: {
                                            color: '#716E6E', // Text color of the suggestions
                                            fontSize: responsiveFontSize(1.6),
                                            fontFamily: 'Outfit-Medium'
                                        },
                                    }}
                                    debounce={200}
                                    enablePoweredByContainer={false}
                                    textInputProps={{
                                        autoCorrect: false,
                                        autoCapitalize: 'none',
                                        placeholderTextColor: '#999999',
                                    }}
                                />
                            </View>
                            <TouchableOpacity 
                                onPress={() => {
                                    try {
                                        getCurrentLocationForField('pickup').catch(err => {
                                            console.log('Unhandled error in getCurrentLocationForField:', err);
                                        });
                                    } catch (error) {
                                        console.log('Error calling getCurrentLocationForField:', error);
                                        Alert.alert('Error', 'An error occurred. Please try again.');
                                    }
                                }}
                                disabled={isGettingLocation && locationType === 'pickup'}
                                style={styles.locationButton}
                            >
                                <Image 
                                    source={pointerImg} 
                                    style={[
                                        styles.locationIcon, 
                                        isGettingLocation && locationType === 'pickup' && styles.locationIconLoading
                                    ]} 
                                />
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Pickup Region, Territory, Area Dropdowns */}
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.header}>Pickup Region</Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {pickupRegionError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{pickupRegionError}</Text> : <></>}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Dropdown
                            style={[styles.dropdownHalf, isPickupRegionFocus && { borderColor: '#DDD' }]}
                            placeholderStyle={styles.placeholderStyle}
                            selectedTextStyle={styles.selectedTextStyle}
                            inputSearchStyle={styles.inputSearchStyle}
                            itemTextStyle={styles.selectedTextStyle}
                            data={pickupRegionsData}
                            maxHeight={300}
                            labelField="label"
                            valueField="value"
                            placeholder={!isPickupRegionFocus ? 'Select Pickup Region' : '...'}
                            searchPlaceholder="Search..."
                            value={pickupRegion}
                            onFocus={() => setIsPickupRegionFocus(true)}
                            onBlur={() => setIsPickupRegionFocus(false)}
                            onChange={handlePickupRegionChange}
                        />
                    </View>

                    {pickupRegion && (
                        <>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={styles.header}>Pickup Territory</Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            {pickupTerritoryError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{pickupTerritoryError}</Text> : <></>}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Dropdown
                                    style={[styles.dropdownHalf, isPickupTerritoryFocus && { borderColor: '#DDD' }]}
                                    placeholderStyle={styles.placeholderStyle}
                                    selectedTextStyle={styles.selectedTextStyle}
                                    inputSearchStyle={styles.inputSearchStyle}
                                    itemTextStyle={styles.selectedTextStyle}
                                    data={pickupTerritoriesData}
                                    maxHeight={300}
                                    labelField="label"
                                    valueField="value"
                                    placeholder={!isPickupTerritoryFocus ? 'Select Pickup Territory' : '...'}
                                    searchPlaceholder="Search..."
                                    value={pickupTerritory}
                                    onFocus={() => setIsPickupTerritoryFocus(true)}
                                    onBlur={() => setIsPickupTerritoryFocus(false)}
                                    onChange={handlePickupTerritoryChange}
                                />
                            </View>
                        </>
                    )}

                    {pickupTerritory && (
                        <>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={styles.header}>Pickup Area</Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            {pickupAreaError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{pickupAreaError}</Text> : <></>}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Dropdown
                                    style={[styles.dropdownHalf, isPickupAreaFocus && { borderColor: '#DDD' }]}
                                    placeholderStyle={styles.placeholderStyle}
                                    selectedTextStyle={styles.selectedTextStyle}
                                    inputSearchStyle={styles.inputSearchStyle}
                                    itemTextStyle={styles.selectedTextStyle}
                                    data={pickupAreasData}
                                    maxHeight={300}
                                    labelField="label"
                                    valueField="value"
                                    placeholder={!isPickupAreaFocus ? 'Select Pickup Area' : '...'}
                                    searchPlaceholder="Search..."
                                    value={pickupArea}
                                    onFocus={() => setIsPickupAreaFocus(true)}
                                    onBlur={() => setIsPickupAreaFocus(false)}
                                    onChange={handlePickupAreaChange}
                                />
                            </View>
                        </>
                    )}

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Recipient Name
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {recipientnameError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{recipientnameError}</Text> : <></>}
                    <View style={styles.inputView}>
                        <InputField
                            label={'Enter Recipient name'}
                            keyboardType=" "
                            value={recipientname}
                            //helperText={'Please enter lastname'}
                            inputType={'others'}
                            onChangeText={(text) => setRecipientname(text)}
                        />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Delivery Location
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {locationdeliveryError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{locationdeliveryError}</Text> : <></>}
                    {isDeliveryCurrentLocation ? (
                        // Show location text with cross button when current location is set
                        <View style={[styles.inputView, { flex: 1, width: responsiveWidth(88), marginBottom: responsiveHeight(2), flexDirection: 'row', alignItems: 'center' }]} >
                            <View style={[styles.textInput, { flex: 1, justifyContent: 'center', paddingVertical: 0 }]}>
                                <Text style={styles.locationText} numberOfLines={2}>{locationdelivery}</Text>
                            </View>
                            <TouchableOpacity 
                                onPress={clearDeliveryCurrentLocation}
                                style={styles.locationButton}
                            >
                                <Image 
                                    source={crossIconImg} 
                                    style={styles.crossIcon} 
                                />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        // Show autocomplete with location pointer button
                        <View style={[styles.inputView, { flex: 1, width: responsiveWidth(88), marginBottom: responsiveHeight(2), flexDirection: 'row', alignItems: 'center' }]} >
                            <View style={{ flex: 1 }}>
                                <GooglePlacesAutocomplete
                                    placeholder="Enter Delivery Location"
                                    minLength={2}
                                    fetchDetails={true}
                                    onPress={(data, details = null) => {
                                        // 'details' is provided when fetchDetails = true
                                        console.log('Place data:', data);
                                        console.log('Place details:', details);
                                        setLocationdelivery(details?.formatted_address);
                                        setLocationdeliveryLat(details?.geometry?.location?.lat) 
                                        setLocationdeliveryLong(details?.geometry?.location?.lng)
                                        setLocationdeliveryError('')
                                        setIsDeliveryCurrentLocation(false); // Not current location, user selected from autocomplete
                                    }}
                                    onFail={error => console.log(error)}
                                    onNotFound={() => console.log('no results')}
                                    query={{
                                        key: Platform.OS == 'android' ? GOOGLE_MAP_KEY_ANDROID : GOOGLE_MAP_KEY_IOS,
                                        language: 'en', // language of the results
                                        components: 'country:gh',
                                    }}
                                    styles={{
                                        textInput: styles.textInput,
                                        listView: styles.listView,
                                        description: {
                                            color: '#716E6E', // Text color of the suggestions
                                            fontSize: responsiveFontSize(1.6),
                                            fontFamily: 'Outfit-Medium'
                                        },
                                    }}
                                    debounce={200}
                                    enablePoweredByContainer={false}
                                    textInputProps={{
                                        autoCorrect: false,
                                        autoCapitalize: 'none',
                                        placeholderTextColor: '#999999',
                                    }}
                                />
                            </View>
                            <TouchableOpacity 
                                onPress={() => {
                                    try {
                                        getCurrentLocationForField('delivery').catch(err => {
                                            console.log('Unhandled error in getCurrentLocationForField:', err);
                                        });
                                    } catch (error) {
                                        console.log('Error calling getCurrentLocationForField:', error);
                                        Alert.alert('Error', 'An error occurred. Please try again.');
                                    }
                                }}
                                disabled={isGettingLocation && locationType === 'delivery'}
                                style={styles.locationButton}
                            >
                                <Image 
                                    source={pointerImg} 
                                    style={[
                                        styles.locationIcon, 
                                        isGettingLocation && locationType === 'delivery' && styles.locationIconLoading
                                    ]} 
                                />
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Delivery Region, Territory, Area Dropdowns */}
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.header}>Delivery Region</Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {deliveryRegionError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{deliveryRegionError}</Text> : <></>}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Dropdown
                            style={[styles.dropdownHalf, isDeliveryRegionFocus && { borderColor: '#DDD' }]}
                            placeholderStyle={styles.placeholderStyle}
                            selectedTextStyle={styles.selectedTextStyle}
                            inputSearchStyle={styles.inputSearchStyle}
                            itemTextStyle={styles.selectedTextStyle}
                            data={deliveryRegionsData}
                            maxHeight={300}
                            labelField="label"
                            valueField="value"
                            placeholder={!isDeliveryRegionFocus ? 'Select Delivery Region' : '...'}
                            searchPlaceholder="Search..."
                            value={deliveryRegion}
                            onFocus={() => setIsDeliveryRegionFocus(true)}
                            onBlur={() => setIsDeliveryRegionFocus(false)}
                            onChange={handleDeliveryRegionChange}
                        />
                    </View>

                    {deliveryRegion && (
                        <>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={styles.header}>Delivery Territory</Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            {deliveryTerritoryError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{deliveryTerritoryError}</Text> : <></>}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Dropdown
                                    style={[styles.dropdownHalf, isDeliveryTerritoryFocus && { borderColor: '#DDD' }]}
                                    placeholderStyle={styles.placeholderStyle}
                                    selectedTextStyle={styles.selectedTextStyle}
                                    inputSearchStyle={styles.inputSearchStyle}
                                    itemTextStyle={styles.selectedTextStyle}
                                    data={deliveryTerritoriesData}
                                    maxHeight={300}
                                    labelField="label"
                                    valueField="value"
                                    placeholder={!isDeliveryTerritoryFocus ? 'Select Delivery Territory' : '...'}
                                    searchPlaceholder="Search..."
                                    value={deliveryTerritory}
                                    onFocus={() => setIsDeliveryTerritoryFocus(true)}
                                    onBlur={() => setIsDeliveryTerritoryFocus(false)}
                                    onChange={handleDeliveryTerritoryChange}
                                />
                            </View>
                        </>
                    )}

                    {deliveryTerritory && (
                        <>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={styles.header}>Delivery Area</Text>
                                <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                            </View>
                            {deliveryAreaError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{deliveryAreaError}</Text> : <></>}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Dropdown
                                    style={[styles.dropdownHalf, isDeliveryAreaFocus && { borderColor: '#DDD' }]}
                                    placeholderStyle={styles.placeholderStyle}
                                    selectedTextStyle={styles.selectedTextStyle}
                                    inputSearchStyle={styles.inputSearchStyle}
                                    itemTextStyle={styles.selectedTextStyle}
                                    data={deliveryAreasData}
                                    maxHeight={300}
                                    labelField="label"
                                    valueField="value"
                                    placeholder={!isDeliveryAreaFocus ? 'Select Delivery Area' : '...'}
                                    searchPlaceholder="Search..."
                                    value={deliveryArea}
                                    onFocus={() => setIsDeliveryAreaFocus(true)}
                                    onBlur={() => setIsDeliveryAreaFocus(false)}
                                    onChange={handleDeliveryAreaChange}
                                />
                            </View>
                        </>
                    )}

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Load Description
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {loaddescError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{loaddescError}</Text> : <></>}
                    <View style={styles.inputView}>
                        <InputField
                            label={'Enter Details'}
                            keyboardType=" "
                            value={loaddesc}
                            //helperText={'Please enter lastname'}
                            inputType={'address'}
                            onChangeText={(text) => setloaddesc(text)}
                        />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Type of Cargo
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Dropdown
                            style={[styles.dropdownHalf, isCargoFocus && { borderColor: '#DDD' }]}
                            placeholderStyle={styles.placeholderStyle}
                            selectedTextStyle={styles.selectedTextStyle}
                            inputSearchStyle={styles.inputSearchStyle}
                            itemTextStyle={styles.selectedTextStyle}
                            data={dataCargo}
                            //search
                            maxHeight={300}
                            labelField="label"
                            valueField="value"
                            placeholder={!isCargoFocus ? 'Select Cargo' : '...'}
                            searchPlaceholder="Search..."
                            value={cargovalue}
                            onFocus={() => setCargoIsFocus(true)}
                            onBlur={() => setCargoIsFocus(false)}
                            onChange={item => {
                                setCargoValue(item.value);
                                setCargoIsFocus(false);
                            }}
                        />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Type of Vehicle
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Dropdown
                            style={[styles.dropdownHalf, isVehicleFocus && { borderColor: '#DDD' }]}
                            placeholderStyle={styles.placeholderStyle}
                            selectedTextStyle={styles.selectedTextStyle}
                            inputSearchStyle={styles.inputSearchStyle}
                            itemTextStyle={styles.selectedTextStyle}
                            data={dataVehicle}
                            //search
                            maxHeight={300} 
                            labelField="label"
                            valueField="value"
                            placeholder={!isVehicleFocus ? 'Select Vehicle' : '...'}
                            searchPlaceholder="Search..."
                            value={vehiclevalue}
                            onFocus={() => setVehicleIsFocus(true)}
                            onBlur={() => setVehicleIsFocus(false)}
                            onChange={item => {
                                setVehicleValue(item.value);
                                setVehicleIsFocus(false);
                            }}
                        />
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Weight (Kg)
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {weightError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{weightError}</Text> : <></>}
                    <View style={styles.inputView}>
                        <InputField
                            label={'Enter weight'}
                            keyboardType="numeric"
                            value={weight}
                            //helperText={'Please enter lastname'}
                            inputType={'others'}
                            onChangeText={(text) => setWeight(text)}
                        />
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Dimension (Ft)
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {dimensionsError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{dimensionsError}</Text> : <></>}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <InputField
                            label={'Enter length'}
                            keyboardType="numeric"
                            value={length}
                            //helperText={'Please enter lastname'}
                            inputType={'small'}
                            onChangeText={(text) => setLength(text)}
                        />
                        <InputField
                            label={'Enter width'}
                            keyboardType="numeric"
                            value={width}
                            //helperText={'Please enter lastname'}
                            inputType={'small'}
                            onChangeText={(text) => setWidth(text)}
                        />
                        {/* <InputField
                            label={'Enter height'}
                            keyboardType="numeric"
                            value={height}
                            //helperText={'Please enter lastname'}
                            inputType={'small'}
                            onChangeText={(text) => setHeight(text)}
                        /> */}
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Pick Up Date
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {pickupdateError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{pickupdateError}</Text> : <></>}
                    <TouchableOpacity onPress={() => setpickupOpen(true)}>
                        <View style={styles.dateView}>
                            <Text style={styles.dayname}>  {pickupdate}</Text>
                            <Image source={dateIconImg} style={styles.iconStyle} />
                        </View>
                    </TouchableOpacity>
                    {openpickup && (
                        Platform.OS === 'android' ? (
                            <RNDateTimePicker
                                mode="date"
                                display='spinner'
                                value={selectedpickup}
                                textColor={'#000'}
                                minimumDate={MIN_DATE}
                                //maximumDate={MAX_DATE}
                                themeVariant="light"
                                onChange={(event, selectedDate) => handleAndroidChange(event, selectedDate)}
                            />) : (
                            <View style={styles.iosPickerContainer}>
                                <RNDateTimePicker
                                    mode="date"
                                    display="spinner" // Spinner for iOS
                                    value={selectedpickup}
                                    textColor={'#000'}
                                    minimumDate={MIN_DATE}
                                    //maximumDate={MAX_DATE}
                                    onChange={(event, selectedDate) => handleIOSChange(event, selectedDate)}
                                />
                                <TouchableOpacity onPress={() => setpickupOpen(false)} style={styles.doneButton}>
                                    <Text style={styles.doneText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )}
                    {/* Pickup Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.header}>Pick Up Time</Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {pickupTimeError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{pickupTimeError}</Text> : <></>}
                    <TouchableOpacity onPress={() => setOpenPickupTime(true)}>
                        <View style={styles.dateView}>
                            <Text style={styles.dayname}>  {pickupTime}</Text>
                            <Image source={dateIconImg} style={styles.iconStyle} />
                        </View>
                    </TouchableOpacity>
                    {openPickupTime && (
                        Platform.OS === 'android' ? (
                            <RNDateTimePicker
                                mode="time"
                                display='spinner'
                                value={selectedPickupTime}
                                textColor={'#000'}
                                themeVariant="light"
                                onChange={(event, selectedTime) => handleAndroidPickupTime(event, selectedTime)}
                            />) : (
                            <View style={styles.iosPickerContainer}>
                                <RNDateTimePicker
                                    mode="time"
                                    display="spinner"
                                    value={selectedPickupTime}
                                    textColor={'#000'}
                                    onChange={(event, selectedTime) => handleIOSPickupTime(event, selectedTime)}
                                />
                                <TouchableOpacity onPress={() => setOpenPickupTime(false)} style={styles.doneButton}>
                                    <Text style={styles.doneText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )}
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Expected Delivery Date
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {deliverydateError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{deliverydateError}</Text> : <></>}
                    <TouchableOpacity onPress={() => setdeliveryOpen(true)}>
                        <View style={styles.dateView}>
                            <Text style={styles.dayname}>  {deliverydate}</Text>
                            <Image source={dateIconImg} style={styles.iconStyle} />
                        </View>
                    </TouchableOpacity>
                    {opendelivery && (
                        Platform.OS === 'android' ? (
                            <RNDateTimePicker
                                mode="date"
                                display='spinner'
                                value={selecteddelivery}
                                textColor={'#000'}
                                minimumDate={MIN_DATE}
                                //maximumDate={MAX_DATE}
                                themeVariant="light"
                                onChange={(event, selectedDate) => handleAndroidChange2(event, selectedDate)}
                            />) : (
                            <View style={styles.iosPickerContainer}>
                                <RNDateTimePicker
                                    mode="date"
                                    display="spinner" // Spinner for iOS
                                    value={selecteddelivery}
                                    textColor={'#000'}
                                    minimumDate={MIN_DATE}
                                    //maximumDate={MAX_DATE}
                                    onChange={(event, selectedDate) => handleIOSChange2(event, selectedDate)}
                                />
                                <TouchableOpacity onPress={() => setdeliveryOpen(false)} style={styles.doneButton}>
                                    <Text style={styles.doneText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )}
                    {/* Delivery Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.header}>Delivery Time</Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {deliveryTimeError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{deliveryTimeError}</Text> : <></>}
                    <TouchableOpacity onPress={() => setOpenDeliveryTime(true)}>
                        <View style={styles.dateView}>
                            <Text style={styles.dayname}>  {deliveryTime}</Text>
                            <Image source={dateIconImg} style={styles.iconStyle} />
                        </View>
                    </TouchableOpacity>
                    {openDeliveryTime && (
                        Platform.OS === 'android' ? (
                            <RNDateTimePicker
                                mode="time"
                                display='spinner'
                                value={selectedDeliveryTime}
                                textColor={'#000'}
                                themeVariant="light"
                                onChange={(event, selectedTime) => handleAndroidDeliveryTime(event, selectedTime)}
                            />) : (
                            <View style={styles.iosPickerContainer}>
                                <RNDateTimePicker
                                    mode="time"
                                    display="spinner"
                                    value={selectedDeliveryTime}
                                    textColor={'#000'}
                                    onChange={(event, selectedTime) => handleIOSDeliveryTime(event, selectedTime)}
                                />
                                <TouchableOpacity onPress={() => setOpenDeliveryTime(false)} style={styles.doneButton}>
                                    <Text style={styles.doneText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )}
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Delivery Type
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    {deliveryTypeError ? <Text style={{ color: 'red', fontFamily: 'PlusJakartaSans-Regular' }}>{deliveryTypeError}</Text> : <></>}
                    <View style={{ marginBottom: responsiveHeight(2), marginLeft: -responsiveWidth(2.5) }}>
                        <RadioGroup
                            radioButtons={radioButtons3}
                            onPress={(id) => {
                                setSelectedId3(id);
                                setDeliveryTypeError('');
                            }}
                            selectedId={selectedId3}
                            layout='row'
                            containerStyle={{ flexWrap: 'wrap' }}
                        />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Load Cash Value
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    <View style={styles.inputView}>
                        <InputField
                            label={'Enter Load Cash Value'}
                            keyboardType="numeric"
                            value={loadcashvalue}
                            //helperText={'Please enter lastname'}
                            inputType={'others'}
                            onChangeText={(text) => setLoadcashvalue(text)}
                        />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Load Photos
                        </Text>
                    </View>
                    {/* {LoadPhotoError ? <Text style={{ color: 'red', fontFamily: 'Outfit-Regular' }}>{LoadPhotoError}</Text> : <></>} */}
                    <View style={{ height: responsiveHeight(20), width: responsiveWidth(89), borderColor: '#E0E0E0', borderWidth: 1, borderRadius: 10, borderStyle: 'dashed', backgroundColor: '#FAFAFA', marginBottom: responsiveHeight(2) }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', marginVertical: 40 }}>
                            <View style={{ height: 40, width: 40, borderRadius: 40, backgroundColor: '#D9FFFF', justifyContent: 'center', alignItems: 'center' }}>
                                <TouchableOpacity onPress={() => pickDocument()}>
                                    <Image
                                        source={uploadImg}
                                        style={{ height: 25, width: 25 }}
                                    />
                                </TouchableOpacity>
                            </View>
                            {!LoadPhoto ?
                                <Text style={{ fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2), color: '#808080', }}>Upload Photo</Text>
                                :
                                <Text style={{ fontFamily: 'Outfit-Medium', fontSize: responsiveFontSize(2), color: '#808080', paddingHorizontal: 5 }}>{LoadPhoto.fileName}</Text>
                            }
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                            style={styles.header}>
                            Payment Term Options
                        </Text>
                        <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontFamily: 'Outfit-Medium', }}> *</Text>
                    </View>
                    <View style={{ marginBottom: responsiveHeight(2), marginLeft: -responsiveWidth(2.5) }}>
                        <RadioGroup
                            radioButtons={radioButtons2}
                            onPress={setSelectedId2}
                            selectedId={selectedId2}
                            layout='row'
                            containerStyle={{ flexWrap: 'wrap' }}
                        />
                    </View>
                </View>


            </ScrollView>
            <View style={styles.buttonwrapper}>
                <CustomButton 
                    label={isCalculatingRate ? "Calculating Rate..." : "Request Pick Up"} 
                    buttonIcon={false} 
                    onPress={() => !isCalculatingRate && updateProfile()} 
                    buttonColor={isCalculatingRate ? 'gray' : null}
                />
            </View>
            {/* </KeyboardAwareScrollView> */}
            <Modal isVisible={isModalVisible}>
                {modalData && (
                    <View style={styles.modalContent}>
                        <View style={styles.modalFlexView}>
                            <Text style={styles.modalTitle}>Load Review</Text>
                            <TouchableOpacity onPress={() => toggleModal()}>
                                <Image
                                    source={crossIconImg}
                                    style={{ height: 20, width: 20 }}
                                />
                            </TouchableOpacity>
                        </View>
                        <View
                            style={{
                                marginVertical: 5,
                                borderBottomColor: '#F3F3F3',
                                borderBottomWidth: StyleSheet.hairlineWidth + 3,
                            }}
                        />
                        <ScrollView style={{ padding: 5 }}>
                            <>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={styles.locationheader}>Pickup Location :</Text>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Image
                                            source={dateIconImg}
                                            style={{ height: 18, width: 18, marginRight: 5 }}
                                        />
                                        <Text style={styles.dateText}>{modalData.pickup_date} {modalData.pickup_time}</Text>
                                    </View>
                                </View>
                                <View style={{ justifyContent: 'center', }}>
                                    <Text style={styles.nameText}>{modalData.sender_name ? modalData.sender_name : modalData.shipper_name}</Text>
                                    <Text style={styles.iconText}>{modalData.pickup_location}</Text>
                                </View>
                                {modalData.pickup_region_name && (
                                    <View style={{ marginTop: 5 }}>
                                        <Text style={styles.productHeaderText}>Region: <Text style={styles.productHeaderValue}>{modalData.pickup_region_name}</Text></Text>
                                        {modalData.pickup_territory_name && (
                                            <Text style={styles.productHeaderText}>Territory: <Text style={styles.productHeaderValue}>{modalData.pickup_territory_name}</Text></Text>
                                        )}
                                        {modalData.pickup_area_name && (
                                            <Text style={styles.productHeaderText}>Area: <Text style={styles.productHeaderValue}>{modalData.pickup_area_name}</Text></Text>
                                        )}
                                    </View>
                                )}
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
                                        <Text style={styles.dateText}>{modalData.expected_delivery_date} {modalData.delivery_time}</Text>
                                    </View>
                                </View>
                                <View style={{ justifyContent: 'center', }}>
                                    <Text style={styles.nameText}>{modalData.recipient_name}</Text>
                                    <Text style={styles.iconText}>{modalData.delivery_location}</Text>
                                </View>
                                {modalData.delivery_region_name && (
                                    <View style={{ marginTop: 5 }}>
                                        <Text style={styles.productHeaderText}>Region: <Text style={styles.productHeaderValue}>{modalData.delivery_region_name}</Text></Text>
                                        {modalData.delivery_territory_name && (
                                            <Text style={styles.productHeaderText}>Territory: <Text style={styles.productHeaderValue}>{modalData.delivery_territory_name}</Text></Text>
                                        )}
                                        {modalData.delivery_area_name && (
                                            <Text style={styles.productHeaderText}>Area: <Text style={styles.productHeaderValue}>{modalData.delivery_area_name}</Text></Text>
                                        )}
                                    </View>
                                )}
                                {modalData.delivery_type && (
                                    <View style={{ marginTop: 5 }}>
                                        <Text style={styles.productHeaderText}>Delivery Type: <Text style={styles.productHeaderValue}>{modalData.delivery_type}</Text></Text>
                                    </View>
                                )}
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
                                <Text style={styles.productHeaderText}>Weight: <Text style={styles.productHeaderValue}>{modalData.weight} KG</Text></Text>
                                <Text style={styles.productHeaderText}>Dimensions: <Text style={styles.productHeaderValue}>{modalData.dimension_l} Ft X {modalData.dimension_b} Ft </Text></Text>
                                <Text style={styles.productHeaderText}>Load Cash Value: <Text style={styles.productHeaderValue}>₵{modalData.load_cache_value}</Text></Text>
                                {modalData.shipping_rate && modalData.shipping_rate.price && (
                                    <>
                                        <View
                                            style={{
                                                marginVertical: 10,
                                                borderBottomColor: '#F3F3F3',
                                                borderBottomWidth: StyleSheet.hairlineWidth + 3,
                                            }}
                                        />
                                        <Text style={styles.locationheader}>Shipping Rate</Text>
                                        <Text style={styles.productHeaderText}>Price: <Text style={styles.productHeaderValue}>₵{modalData.shipping_rate.price}</Text></Text>
                                    </>
                                )}
                            </>
                        </ScrollView>
                        <View style={{ marginTop: 10, marginBottom: -responsiveHeight(2) }}>
                            <CustomButton label={"Submit Request"} buttonIcon={false} onPress={() => finalSubmit()} />
                        </View>
                    </View>
                )}
            </Modal>
        </SafeAreaView>
    )
}

export default AddShippingDetails

const styles = StyleSheet.create({
    Container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    wrapper: {
        padding: 20,
        marginBottom: responsiveHeight(1)
    },
    textinputview: {
        marginTop: responsiveHeight(5),
        paddingHorizontal: 20,
    },
    mobileinputview: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        //marginBottom: responsiveHeight(5),
        paddingHorizontal: 20
    },
    imageView: {
        marginTop: responsiveHeight(4),
        paddingHorizontal: 20,
        alignSelf: 'center'
    },
    imageStyle: {
        height: 90,
        width: 90,
        borderRadius: 40,
        marginBottom: 10
    },
    plusIcon: {
        position: 'absolute',
        bottom: 10,
        left: 75
    },
    inputView: {
        //paddingVertical: 2
    },
    dropdown: {
        height: responsiveHeight(8),
        borderColor: 'gray',
        borderWidth: 0.7,
        borderRadius: 4,
        paddingHorizontal: 8,
        marginTop: 5
    },
    placeholderStyle: {
        fontSize: responsiveFontSize(1.8),
        color: '#808080',
        fontFamily: 'Outfit-Medium',
    },
    selectedTextStyle: {
        fontSize: responsiveFontSize(1.8),
        color: '#808080',
        fontFamily: 'Outfit-Medium',
    },
    inputSearchStyle: {
        height: 40,
        fontSize: responsiveFontSize(1.8),
        color: '#808080',
        fontFamily: 'Outfit-Medium',
    },
    dropdownView: {
        marginBottom: 35,
        paddingHorizontal: 20,
    },
    buttonwrapper: {
        padding: 20,
        // position: 'absolute',
        // bottom: 0,
        width: responsiveWidth(100),
        // marginBottom: responsiveHeight(5)
    },
    tableHeader: {
        color: '#444444',
        fontFamily: 'Poppins-SemiBold',
        fontSize: responsiveFontSize(2),
        fontWeight: 'bold',
        textAlign: 'left',
    },
    tableHeader: {
        color: '#444444',
        fontFamily: 'Poppins-SemiBold',
        fontSize: responsiveFontSize(2),
        fontWeight: 'bold',
        textAlign: 'center',
    },
    header: {
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(2),
        color: '#2F2F2F',
        marginBottom: responsiveHeight(1),
        textAlign: 'left',
        marginTop: -5
    },
    textInput: {
        height: 50,
        color: '#808080',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.8),
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
    },
    listView: {
        backgroundColor: '#fff',
        borderColor: '#E0E0E0',
        borderWidth: 1,
    },
    iconImage: {
        width: 20,
        height: 20,
        marginRight: 10
    },
    dropdownHalf: {
        height: responsiveHeight(7.2),
        width: responsiveWidth(89),
        borderColor: '#DDD',
        borderWidth: 0.7,
        borderRadius: 8,
        paddingHorizontal: 8,
        marginTop: 5,
        marginBottom: responsiveHeight(4)
    },
    dateView: { height: responsiveHeight(7), width: responsiveWidth(89), borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: responsiveHeight(2), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10 },
    iconStyle: { height: 25, width: 25, resizeMode: 'contain' },
    dayname: {
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.8),
        color: '#808080',
    },
    //modal
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        //alignItems: 'center',
    },
    modalTitle: {
        fontSize: responsiveFontSize(2.5),
        fontFamily: 'Outfit-Medium',
        marginBottom: responsiveHeight(2),
        color: '#1E2023'
    },
    modalFlexView: {
        flexDirection: 'row',
        justifyContent: 'space-between',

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
    doneButton: {
        marginTop: 10,
        padding: 10,
        backgroundColor: '#EEF8FF',
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: responsiveHeight(5)
    },
    doneText: {
        color: '#000',
        fontWeight: 'bold',
    },
    locationButton: {
        marginLeft: responsiveWidth(2),
        padding: responsiveWidth(2),
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationIcon: {
        height: responsiveWidth(6),
        width: responsiveWidth(6),
        tintColor: '#339999',
        resizeMode: 'contain',
    },
    locationIconLoading: {
        opacity: 0.5,
    },
    locationText: {
        color: '#808080',
        fontFamily: 'Outfit-Medium',
        fontSize: responsiveFontSize(1.8),
        paddingVertical: responsiveHeight(1),
    },
    crossIcon: {
        height: responsiveWidth(5),
        width: responsiveWidth(5),
        tintColor: '#999999',
        resizeMode: 'contain',
    },
});