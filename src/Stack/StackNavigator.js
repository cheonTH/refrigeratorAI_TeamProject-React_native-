// navigation/StackNavigator.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../Home/HomeScreen';
import LoginScreen from '../Login/Login';
import BoardScreen from '../Board/Board';
import BoardDetailScreen from '../Board/BoardDetail';
import BoardWrite from '../Board/BoardWrite';
import Signup from '../Login/Signup';
import RefrigeratorPage from '../Fridge/RefrigeratorPage';

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={Signup} />
      <Stack.Screen name="board" component={BoardScreen} />
      <Stack.Screen name="BoardDetail" component={BoardDetailScreen} />
      <Stack.Screen name="BoardWrite" component={BoardWrite} />
      <Stack.Screen name="Fridge" component={RefrigeratorPage} />
    </Stack.Navigator>
  );
}
