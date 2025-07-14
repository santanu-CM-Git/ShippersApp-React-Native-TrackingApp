import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notificationStatus: false,
  notifications: []
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotificationStatus: (state, action) => {
      state.notificationStatus = action.payload;
    },
    addNotification: (state, action) => {
      state.notifications.push(action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.notificationStatus = false;
    }
  }
});

export const { setNotificationStatus, addNotification, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer; 