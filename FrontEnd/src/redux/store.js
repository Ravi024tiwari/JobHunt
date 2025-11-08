import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // localStorage ke liye

//hum yha par reducers ko import karenge
import authReducer from  "./authSlice.js"
import companyReducer from "./companySlice.js"
import jobReducer from  "./jobSlice.js"
import applicationReducer from "./applicationSlice.js"

// Yahaan hum apne saare slices import karenge (Abhi ke liye khali hai)
// import authReducer from './authSlice';

// Saare reducers ko combine karein
//Here we combine all the reducers to it
const rootReducer = combineReducers({
   auth: authReducer, 
   company:companyReducer,
   job:jobReducer,
   applications:applicationReducer
  // Jab hum authSlice banayenge, tab ise uncomment karenge
});

// Persist config
const persistConfig = {
  key: 'root',
  version: 1,
  storage,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Store ko configure karein
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // redux-persist ke in actions ko ignore karein
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Persistor ko export karein
const persistor = persistStore(store);

export {persistor}