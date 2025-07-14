import {configureStore} from '@reduxjs/toolkit'
import cartSlice from './cartSlice'
import productSlice from './productSlice';
import notificationReducer from './notificationSlice';

export const store = configureStore({
    reducer:{
        cart: cartSlice,
        products: productSlice,
        notifications: notificationReducer
    }
})

export default store;