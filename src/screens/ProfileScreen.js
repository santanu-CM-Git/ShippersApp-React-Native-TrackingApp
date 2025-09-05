import React, { useState, useContext, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert, Image, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import CheckBox from '@react-native-community/checkbox'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { Dropdown } from 'react-native-element-dropdown';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

import {launchImageLibrary} from 'react-native-image-picker';
import { TextInput, LongPressGestureHandler, State } from 'react-native-gesture-handler'
import { deleteImg, editImg, phoneImg, plus, searchImg, userPhoto } from '../utils/Images'
import CustomHeader from '../components/CustomHeader'
import CustomButton from '../components/CustomButton'
import InputField from '../components/InputField';
import { AuthContext } from '../context/AuthContext';
import { useHeaderHeight } from "@react-navigation/elements";
import Loader from '../utils/Loader';
import { API_URL } from '@env'
import axios from 'axios';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from 'react-native-toast-message';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';


const ProfileScreen = ({ route }) => {
  const navigation = useNavigation();
  const { userInfo } = useContext(AuthContext);
  const [value, setValue] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
  const [isLoading, setIsLoading] = useState(true)
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [phoneno, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postaddress, setPostaddress] = useState('');
  const [pickedDocument, setPickedDocument] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [firstNameError, setFirstNameError] = useState('')
  const [businessname, setBusinessname] = useState('');
  const [ghanacardno, setGhanacardno] = useState('');

  const headerHeight = useHeaderHeight();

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
          setFirstname(firstName)
          setLastname(lastName)
          setPhone(userInfo?.phone)
          setEmail(userInfo?.email)
          setAddress(userInfo?.address)
          setBusinessname(userInfo?.business_type)
          setGhanacardno(userInfo?.ghana_card_number)
          //setCity(userInfo?.city)
          setPostaddress(userInfo?.zipcode)
          //setPickedDocument(userInfo?.photo)
          setImageFile(userInfo?.picture_url)
          //setValue(userInfo?.roll)
          setIsLoading(false);
        })
        .catch(e => {
          console.log(`User fetch error ${e}`)
        });
    });
  }

  useEffect(() => {
    fetchProfileDetails()
  }, [])
  useFocusEffect(
      React.useCallback(() => {
        fetchProfileDetails()
      }, [])
    )

    const pickDocument = async () => {
      try {
          const options = {
              mediaType: 'photo',
              includeBase64: false,
              maxHeight: 2000,
              maxWidth: 2000,
          };
  
          launchImageLibrary(options, async (response) => {
              if (response.didCancel) {
                  console.log('Document picker was cancelled');
                  return;
              }
              
              if (response.errorMessage) {
                  console.error('Error picking document', response.errorMessage);
                  return;
              }
  
              if (response.assets && response.assets.length > 0) {
                  const pickedImage = response.assets[0];
                  
                  //console.log('URI: ', pickedImage.uri);
                  //console.log('Type: ', pickedImage.type);
                  //console.log('Name: ', pickedImage.fileName);
                  //console.log('Size: ', pickedImage.fileSize);
  
                  setPickedDocument(pickedImage);
                  await fileUpload(pickedImage.uri);
              }
          });
  
      } catch (err) {
          console.error('Error picking document', err);
      }
  };

  const fileUpload = async (uri) => {
    AsyncStorage.getItem('userToken', (err, usertoken) => {
      const formData = new FormData();
      formData.append("profile_pic", {
        uri: uri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      });
      console.log(JSON.stringify(formData), 'bbb')
      axios.post(`${API_URL}/api/driver/shipper-profile-pic-upload`, formData, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'multipart/form-data',
          "Authorization": 'Bearer ' + usertoken,
        },
      })
        .then(res => {
          console.log(res.data.response)
          if (res.data.response.status.code === 200) {
            setIsLoading(false)
            Toast.show({
              type: 'success',
              text1: '',
              text2: res.data.response.status.message,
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
          console.log(e.response.data?.response)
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

  const updateProfile = () => {
    AsyncStorage.getItem('userToken', (err, usertoken) => {
      setIsLoading(true)
      var option = {}
      if (email) {
        var option = {
          "firstName": firstname,
          "lastName": lastname,
          "business_type": businessname,
          "email": email,
          "address": address,
          "zipcode": postaddress,
          "ghana_card_number": ghanacardno
        }
      } else {
        var option = {
          "firstName": firstname,
          "lastName": lastname,
          "business_type": businessname,
          "address": address,
          "zipcode": postaddress,
          "ghana_card_number": ghanacardno
        }
      }
      axios.post(`${API_URL}/api/driver/shipper-personalinformation`, option, {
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
            Toast.show({
              type: 'success',
              text1: 'Hello',
              text2: "Update Successfully",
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
      <CustomHeader commingFrom={'editProfile'} onPress={() => navigation.goBack()} title={'Edit Profile'} />
      <KeyboardAwareScrollView>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.imageView}>

            {pickedDocument == null ?
              imageFile != null ?
                <Image
                  source={{ uri: imageFile + '?' + new Date() }}
                  style={styles.imageStyle}
                /> :
                <Image
                  source={userPhoto}
                  style={styles.imageStyle}
                /> :
              <Image
                source={{ uri: pickedDocument.uri }}
                style={styles.imageStyle}
              />

            }
            <TouchableOpacity style={styles.plusIcon} onPress={() => pickDocument()}
            >
              <Image source={plus} style={{ height: 23, width: 23 }} />
            </TouchableOpacity>
          </View>
          <Text style={styles.tableHeader}>Upload profile photo</Text>
          <View style={styles.textinputview}>
            <Text
              style={styles.header}>
              Primary mobile number
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'Mobile number'}
                keyboardType=" "
                value={phoneno}
                helperText={firstNameError}
                inputType={'nonedit'}
                editable={false}
              //onChangeText={(text) => changeFirstname(text)}
              />
            </View>
            <Text
              style={styles.header}>
              First Name
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'First name'}
                keyboardType=" "
                value={firstname}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setFirstname(text)}
              />
            </View>
            <Text
              style={styles.header}>
              Last Name
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'Last Name'}
                keyboardType=" "
                value={lastname}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setLastname(text)}
              />
            </View>
            <Text
              style={styles.header}>
              Email
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'e.g. abc@gmail.com'}
                keyboardType=" "
                value={email}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setEmail(text)}
              />
            </View>
            <Text
              style={styles.header}>
              Address
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'Address'}
                keyboardType=" "
                value={address}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setAddress(text)}
              />
            </View>

            <Text
              style={styles.header}>
              Business Name
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'Business Name'}
                keyboardType=" "
                value={businessname}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setBusinessname(text)}
              />
            </View>
            {/* <Text
              style={styles.header}>
              City
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'City'}
                keyboardType=" "
                value={city}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setCity(text)}
              />
            </View> */}
            <Text
              style={styles.header}>
              Ghana Post Address
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'Post Address'}
                keyboardType=" "
                value={postaddress}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setPostaddress(text)}
              />
            </View>
            <Text
              style={styles.header}>
              Ghana Card Number
            </Text>
            <View style={styles.inputView}>
              <InputField
                label={'Ghana Card Number'}
                keyboardType=" "
                value={ghanacardno}
                //helperText={'Please enter lastname'}
                inputType={'others'}
                onChangeText={(text) => setGhanacardno(text)}
              />
            </View>
          </View>


        </ScrollView>
        <View style={styles.buttonwrapper}>
          <CustomButton label={"Update Changes"} buttonIcon={false} onPress={() => updateProfile()} />
        </View>
      </KeyboardAwareScrollView>

    </SafeAreaView>
  )
}

export default ProfileScreen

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
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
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
    marginBottom: responsiveHeight(5)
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
    marginTop: -10
  },
});