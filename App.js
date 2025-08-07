import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { FridgeProvider } from './src/Fridge/context/FridgeContext';

import HomeScreen from './src/Home/HomeScreen';
import BoardScreen from './src/Board/Board';
import BoardDetailScreen from './src/Board/BoardDetail';
import BoardWrite from './src/Board/BoardWrite';
import RefrigeratorPage from './src/Fridge/RefrigeratorPage';
import LoginScreen from './src/Login/Login';
import MyPageScreen from './src/Login/MyPage';

import { AuthProvider, useAuth } from './src/Auth/AuthConfig';
import Signup from './src/Login/Signup';
import BoardEditScreen from './src/Board/BoardEdit';
import BoardSearch from './src/Board/BoardSearch';
import DeleteAccount from './src/Login/DeleteAccount';
import Find_Password from './src/Login/FindPassword';
import RebuildPassword from './src/Login/RebuildPassword';
import EditInfoScreen from './src/Login/EditInfo';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// 🧩 게시판 스택 (BoardScreen 전용)
function BoardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="게시판" component={BoardScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

// 🧩 하단 탭 구성
function MainTabs() {
  const { isLoggedIn } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          height: 70,
          paddingBottom: 12,
          paddingTop: 5,
          elevation: 0,
          shadowOpacity: 0,
          borderTopWidth: 1,
          borderTopColor: '#ddd',
          backgroundColor: 'white',
        },
        tabBarLabelStyle: {
          fontSize: 13,
        },
        tabBarActiveTintColor: '#3498db', // 활성화된 탭 아이콘과 라벨 색상
        tabBarInactiveTintColor: '#8e8e93', // 비활성화된 탭 아이콘과 라벨 색상
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === '홈') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === '게시판') {
            iconName = focused ? 'clipboard' : 'clipboard-outline';
          } else if (route.name === '냉장고') {
            iconName = focused ? 'fast-food' : 'fast-food-outline';
          } else if (route.name === '마이페이지') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === '로그인') {
            iconName = focused ? 'log-in' : 'log-in-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="홈" component={HomeScreen} />
      <Tab.Screen name="게시판" component={BoardStack} />
      <Tab.Screen name="냉장고" component={RefrigeratorPage} />
      {isLoggedIn ? (
        <Tab.Screen name="마이페이지" component={MyPageScreen} />
      ) : (
        <Tab.Screen name="로그인" component={LoginScreen} />
      )}
    </Tab.Navigator>
  );
}

// 🧩 전체 앱 스택 (게시글 상세/글쓰기 포함)
function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="게시글 상세" component={BoardDetailScreen} options={{ headerShown: false }}/>
      <Stack.Screen name="글쓰기" component={BoardWrite} />
      <Stack.Screen name="게시글 수정" component={BoardEditScreen} />
      <Stack.Screen name="게시글 검색" component={BoardSearch} />
      <Stack.Screen name="회원가입" component={Signup} />
      <Stack.Screen name="계정 탈퇴" component={DeleteAccount} />
      <Stack.Screen name="FindPassword" component={Find_Password} />
      <Stack.Screen name="RebuildPassword" component={RebuildPassword} />
      <Stack.Screen name="EditInfo" component={EditInfoScreen} />
    </Stack.Navigator>
  );
}

// ✅ 최상위 앱 구성
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
          <AuthProvider>
            <FridgeProvider>
              <NavigationContainer>
                <AppStack />
              </NavigationContainer>
            </FridgeProvider>
          </AuthProvider>
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
