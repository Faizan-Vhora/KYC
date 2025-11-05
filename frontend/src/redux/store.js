import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import kycReducer from './slices/kycSlice';
import configReducer from './slices/configSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    kyc: kycReducer,
    config: configReducer,
  },
});

export default store;
