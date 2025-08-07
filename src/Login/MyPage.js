import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useAuth } from '../Auth/AuthConfig';
import backURL from '../api/backEndURL';

const MyPageScreen = () => {
  const { logout } = useAuth();
  const navigation = useNavigation();

  const [email, setEmail] = useState('');
  const [nickName, setNickName] = useState('');
  const [veganType, setVeganType] = useState('');
  const [foodOptions, setFoodOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserInfo = async () => {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${backURL}/api/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const { email, nickName, veganType, foodOptions } = response.data;
      setEmail(email || '');
      setNickName(nickName || '');

      const rawVeganType = veganType?.toLowerCase();

      if (rawVeganType === 'non-vegan' || rawVeganType === '논비건') {
        setVeganType('논비건');
      } else if (rawVeganType === 'vegan' || rawVeganType === '비건') {
        setVeganType('비건');
      } else {
        setVeganType('선택 안 함');
      }

      setFoodOptions(foodOptions || []);
    } catch (error) {
      console.error('사용자 정보 불러오기 실패:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchUserInfo();
    }, [])
  );

  const handleLogout = async () => {
    Alert.alert('로그아웃', '정말 로그아웃하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '확인',
        onPress: async () => {
          await logout();
          Alert.alert('로그아웃', '로그아웃이 완료되었습니다.');
          navigation.navigate('홈');
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#999" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 마이페이지</Text>
      <View style={styles.infoBox}>
        {/* 수정 버튼 */}
        <View style={styles.editRow}>
          <View style={{ flex: 1 }} />
          <TouchableOpacity onPress={() => navigation.navigate('EditInfo')}>
            <Text style={styles.editText}>수정</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>닉네임:</Text>
        <Text style={styles.value}>{nickName || '닉네임 없음'}</Text>

        <Text style={styles.label}>이메일:</Text>
        <Text style={styles.value}>{email || '이메일 없음'}</Text>

        <Text style={styles.label}>음식 성향:</Text>
        <Text style={styles.value}>{veganType || '선택 안 함'}</Text>

        {veganType === '논비건' && (
          <>
            <Text style={styles.label}>선호 음식 카테고리:</Text>
            {foodOptions.length > 0 ? (
              foodOptions.map((food, index) => (
                <Text key={index} style={styles.value}>• {food}</Text>
              ))
            ) : (
              <Text style={styles.value}>선택된 카테고리 없음</Text>
            )}
          </>
        )}
      </View>

      <View style={styles.buttonWrapper}>
        <Button title="계정 탈퇴" color="#007BFF" onPress={() => navigation.navigate('계정 탈퇴')} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="로그아웃" color="#FF6347" onPress={handleLogout} />
      </View>
    </View>
  );
};

export default MyPageScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#fdfdfd',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  infoBox: {
    marginBottom: 40,
    backgroundColor: '#f1f1f1',
    padding: 20,
    borderRadius: 10,
  },
  editRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  editText: {
    color: '#007BFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    marginTop: 5,
    color: '#333',
  },
  buttonWrapper: {
    marginBottom: 10,
  },
  buttonContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
});
