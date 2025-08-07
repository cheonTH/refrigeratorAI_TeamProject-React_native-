import { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import firebaseApp from '../Firebase/FirebaseConfig';
import { useAuth } from '../Auth/AuthConfig';
import backURL from '../api/backEndURL';

const LoginScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleFirebaseLogin = async () => {
    if (!email || !password) {
      Alert.alert('입력 오류', '이메일과 비밀번호를 모두 입력해주세요.');
      return;
    }
    try {
      const auth = getAuth(firebaseApp);
      console.log('👉 로그인 시도 중...');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      const firebaseUid = userCredential.user.uid;

      console.log('✅ Firebase UID:', firebaseUid);

      const response = await axios.post(`${backURL}/api/users/firebase-login`, {
        firebaseToken: idToken,
        firebaseUid: firebaseUid, // ✅ Firebase UID 함께 전달
      });

      const { token: jwtToken, nickName, veganType, preferredFoods } = response.data;
      console.log('🔥 응답 확인:', response.data); // ← 여기에 추가

      await login({ token: jwtToken, email, nickName, veganType, preferredFoods });

      Alert.alert('로그인', `${nickName || '사용자'}님 환영합니다!`);

      navigation.navigate('홈');
    } catch (error) {
      console.error('❌ 로그인 실패:', error.code, error.message);
      console.error('로그인 실패:', error);
      const message = error.response?.data?.message || '로그인에 실패했습니다. 이메일 또는 비밀번호를 확인해주세요.';
      Alert.alert('로그인 실패', message);
    }
  };


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase 로그인</Text>

      <TextInput
        style={styles.input}
        placeholder="이메일"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="비밀번호"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleFirebaseLogin}>
        <Text style={styles.buttonText}>로그인</Text>
      </TouchableOpacity> 

      <TouchableOpacity onPress={() => navigation.navigate('회원가입')}>
        <Text style={styles.signupText}>아직 회원이 아니신가요? 회원가입</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('FindPassword')}>
        <Text style={styles.signupText}>비밀번호 찾기</Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#f90',
    padding: 12,
    alignItems: 'center',
    marginVertical: 8,
    borderRadius: 8,
  },
  buttonText: { color: 'white', fontWeight: 'bold' },
  link: { color: 'gray', textAlign: 'center', marginTop: 10 },
  selected: { color: '#f90', fontWeight: 'bold', marginHorizontal: 10 },
  unselected: { color: '#000', marginHorizontal: 10 },
  categoryButton: {
    borderWidth: 1,
    padding: 6,
    margin: 5,
    borderRadius: 5,
    borderColor: '#ccc',
  },
  signupText: {
    marginTop: 20,
    color: '#007BFF',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
