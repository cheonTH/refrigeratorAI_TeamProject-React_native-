import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const checkLogin = async () => {
      const token = await AsyncStorage.getItem('token');
      setIsLoggedIn(!!token && token !== 'null');
    };
    checkLogin();
  }, []);

  const login = async ({ token, email, nickName, veganType, preferredFoods }) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('email', email);
    await AsyncStorage.setItem('nickName', nickName);
    await AsyncStorage.setItem('veganType', veganType);
    if (veganType === '논비건' || veganType === 'NON_VEGAN') {
      await AsyncStorage.setItem('preferredFoods', JSON.stringify(preferredFoods));
    }
    setIsLoggedIn(true);
    setUserInfo({ email, nickName });
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['token', 'email', 'nickName', 'veganType', 'preferredFoods']);
    setIsLoggedIn(false);
    setUserInfo(null);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, userInfo }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
