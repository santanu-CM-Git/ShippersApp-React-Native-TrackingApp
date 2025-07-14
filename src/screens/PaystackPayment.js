import React, { useState } from 'react';
import { Button, View, Alert } from 'react-native';
import { Paystack } from 'react-native-paystack-webview';

const PaystackPayment = () => {
    const [showPaystackWebView, setShowPaystackWebView] = useState(false);

    const handlePaymentSuccess = (response) => {
        // Handle successful payment
        Alert.alert('Success', `Payment successful! Transaction ID: ${response.transactionRef}`);
        setShowPaystackWebView(false); // Close the WebView
    };

    const handlePaymentClose = () => {
        // Handle when the user closes the WebView
        Alert.alert('Info', 'Payment window closed.');
        setShowPaystackWebView(false); // Close the WebView
    };

    return (
        <View style={{ flex: 1 }}>
            <Button
                title="Pay with Paystack"
                onPress={() => setShowPaystackWebView(true)}
            />

            {showPaystackWebView && (
                <Paystack
                    paystackKey="pk_test_b3d0ece128ee31516846c268ce3f419fe7b38ea1"
                    amount={'25000.00'}
                    billingEmail="paystackwebview@something.com"
                    activityIndicatorColor="green"
                    onCancel={(e) => {
                        // handle response here
                    }}
                    onSuccess={(res) => {
                        // handle response here
                    }}
                    autoStart={true}
                />
            )}
        </View>
    );
};

export default PaystackPayment;