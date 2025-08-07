import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  getAuth,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../Auth/AuthConfig';
import backURL from '../api/backEndURL';

const DeleteAccount = ({ navigation }) => {
  const [password, setPassword] = useState('');
  const auth = getAuth();
  const { setIsLoggedIn } = useAuth()

  const handleDelete = async () => {
    try {
      const email = await AsyncStorage.getItem('email');
      const token = await AsyncStorage.getItem('token'); // ✅ 토큰 가져오기
      const user = auth.currentUser;

      if (!email || !user || !token) {
        Alert.alert('오류', '로그인 정보가 없습니다.');
        return;
      }

      if (!password) {
        Alert.alert('비밀번호 필요', '비밀번호를 입력해주세요.');
        return;
      }

      const credential = EmailAuthProvider.credential(email, password);

      // 🔐 Firebase 재인증
      await reauthenticateWithCredential(user, credential);

      Alert.alert(
        '계정 삭제 확인',
        '정말로 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
        [
          { text: '취소', style: 'cancel' },
          {
            text: '삭제',
            style: 'destructive',
            onPress: async () => {
              try {
                // ✅ 백엔드 계정 삭제 요청 (토큰 포함)
                await axios.delete(`${backURL}/api/users/delete-account`, {
                  headers: {
                    Authorization: `Bearer ${token}`, // ✅ 토큰 헤더
                  },
                  data: {
                    firebaseUid: user.uid,
                    email: email,
                  },
                });

                // ✅ Firebase 계정 삭제
                await deleteUser(user);

                // ✅ 로컬 스토리지 초기화
                await AsyncStorage.clear();

                Alert.alert('완료', '계정이 성공적으로 삭제되었습니다.');
                setIsLoggedIn(false)
                navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
              } catch (error) {
                console.error('계정 삭제 실패', error);
                Alert.alert('오류', '계정 삭제 중 문제가 발생했습니다.');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('재인증 실패', error);
      Alert.alert('인증 실패', '비밀번호가 올바르지 않거나 로그인 상태가 아닙니다.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>계정 삭제</Text>
      <Text style={styles.label}>비밀번호를 입력하세요</Text>
      <TextInput
        style={styles.input}
        secureTextEntry
        placeholder="비밀번호"
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>계정 삭제</Text>
      </TouchableOpacity>
    </View>
  );
};

export default DeleteAccount;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 32,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
