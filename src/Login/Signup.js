import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import firebaseApp from '../Firebase/FirebaseConfig';
import backURL from '../api/backEndURL';

const Signup = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [emailChecked, setEmailChecked] = useState(false);
  const [isEmailDuplicated, setIsEmailDuplicated] = useState(null);
  const [domainSelect, setDomainSelect] = useState('gmail.com');
  const [customDomain, setCustomDomain] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [hasSentCode, setHasSentCode] = useState(false);

  const [nickName, setNickName] = useState('');
  const [isNicknameDuplicated, setIsNicknameDuplicated] = useState(null);

  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const [gender, setGender] = useState('');
  const [veganType, setVeganType] = useState('');
  const [preferredFoods, setPreferredFoods] = useState([]);

  const categories = ['한식', '중식', '양식', '일식', '디저트', '분식', '기타 음식'];

  const fullEmail = `${email}@${domainSelect === 'direct' ? customDomain : domainSelect}`;

  const checkEmailDuplicate = async () => {
    try {
      const res = await axios.get(`${backURL}/api/users/check-email?email=${fullEmail}`);
      if (res.data) {
        Alert.alert('중복된 이메일입니다.');
        setIsEmailDuplicated(true);
      } else {
        Alert.alert('사용 가능한 이메일입니다.');
        setIsEmailDuplicated(false);
        setEmailChecked(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendVerificationCode = async () => {
    try {
      await axios.post(`${backURL}/api/email/send-code`, {
        email: fullEmail,
      });
      setHasSentCode(true);
      Alert.alert('인증번호가 전송되었습니다.');
    } catch (err) {
      console.error(err);
      Alert.alert('인증번호 전송 실패');
    }
  };

  const verifyCode = async () => {
    if (!verificationCode.trim()) {
      Alert.alert('인증번호를 입력해주세요.');
      return;
    }

    try {
      const res = await axios.post(`${backURL}/api/email/verify-code`, {
        email: fullEmail,
        code: verificationCode,
      });

      if (res.data.success) {
        setIsVerified(true);
        setHasSentCode(false); // 인증 완료 시 버튼 텍스트 초기화
        Alert.alert('이메일이 인증되었습니다!');
      } else {
        setIsVerified(false);
        Alert.alert(res.data.message || '인증번호가 일치하지 않습니다.');
      }
    } catch (error) {
      console.error('이메일 인증 오류:', error);
      setIsVerified(false);
      Alert.alert('인증번호 확인 중 오류가 발생했습니다.');
    }
  };

  const checkNicknameDuplicate = async () => {
    try {
      const res = await axios.get(`${backURL}/api/users/check-nickname?nickName=${nickName}`);
      if (res.data) {
        Alert.alert('중복된 닉네임입니다.');
        setIsNicknameDuplicated(true);
      } else {
        Alert.alert('사용 가능한 닉네임입니다.');
        setIsNicknameDuplicated(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleCategory = (category) => {
    if (preferredFoods.includes(category)) {
      setPreferredFoods((prev) => prev.filter((item) => item !== category));
    } else {
      if (preferredFoods.length >= 3) {
        Alert.alert('음식 카테고리는 최대 3개까지만 선택할 수 있습니다.');
        return;
      }
      setPreferredFoods((prev) => [...prev, category]);
    }
  };
  

  const handleSignup = async () => {
    if (!isVerified) return Alert.alert('이메일 인증을 완료해주세요.');
    if (password !== passwordConfirm) return Alert.alert('비밀번호가 일치하지 않습니다.');
    if (!nickName || isNicknameDuplicated) return Alert.alert('닉네임을 확인해주세요.');

    try {
      const auth = getAuth(firebaseApp);
      const userCredential = await createUserWithEmailAndPassword(auth, fullEmail, password);
      
      const uid = userCredential.user.uid;

      await axios.post(`${backURL}/api/users/firebase-signup`, {
        email: fullEmail,
        nickName,
        password,
        gender,
        veganType,
        foodOptions: preferredFoods,
        firebaseUid: uid, // ✅ UID도 함께 전달
      });

      Alert.alert("회원가입", '회원가입이 완료되었습니다.');
      navigation.goBack();
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        Alert.alert('이미 가입된 이메일입니다.');
      } else {
        console.error(err);
        Alert.alert('회원가입 실패');
      }
    }

  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>이메일</Text>
      <View style={styles.row}>
        <TextInput
          placeholder="이메일"
          style={styles.inputHalf}
          value={email}
          onChangeText={setEmail}
        />
        <Picker
          selectedValue={domainSelect}
          style={styles.inputHalf}
          onValueChange={(value) => setDomainSelect(value)}
        >
          <Picker.Item label="gmail.com" value="gmail.com" />
          <Picker.Item label="naver.com" value="naver.com" />
          <Picker.Item label="직접 입력" value="direct" />
        </Picker>
      </View>
      {domainSelect === 'direct' && (
        <TextInput
          placeholder="직접 입력 도메인"
          style={styles.input}
          value={customDomain}
          onChangeText={setCustomDomain}
        />
      )}
      <TouchableOpacity style={styles.button} onPress={checkEmailDuplicate}>
        <Text style={styles.buttonText}>중복 확인</Text>
      </TouchableOpacity>

      {emailChecked && !isEmailDuplicated && (
        <>
          <TouchableOpacity
            style={[styles.button, isVerified && styles.disabledButton]}
            onPress={sendVerificationCode}
            disabled={isVerified}
          >
            <Text style={styles.buttonText}>
              {hasSentCode ? '인증번호 재전송' : '인증번호 전송'}
            </Text>
          </TouchableOpacity>

          <TextInput
            placeholder="인증번호 입력"
            style={styles.input}
            value={verificationCode}
            onChangeText={setVerificationCode}
          />

          <TouchableOpacity
            style={[styles.button, isVerified && styles.disabledButton]}
            onPress={verifyCode}
            disabled={isVerified}
          >
            <Text style={styles.buttonText}>인증번호 확인</Text>
          </TouchableOpacity>
        </>
      )}

      {isVerified && (
        <>
          <Text style={styles.label}>닉네임</Text>
          <View style={styles.row}>
            <TextInput
              placeholder="닉네임"
              style={styles.inputHalf}
              value={nickName}
              onChangeText={setNickName}
            />
            <TouchableOpacity style={styles.button} onPress={checkNicknameDuplicate}>
              <Text style={styles.buttonText}>중복확인</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            placeholder="비밀번호 (8~20자, 특수문자 포함)"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
          <TextInput
            placeholder="비밀번호 확인"
            secureTextEntry
            style={styles.input}
            value={passwordConfirm}
            onChangeText={setPasswordConfirm}
          />

          <Text style={styles.label}>성별</Text>
          <View style={styles.row}>
            {['남성', '여성', '선택 안 함'].map((option) => (
              <TouchableOpacity key={option} onPress={() => setGender(option)}>
                <Text style={gender === option ? styles.selected : styles.unselected}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>음식 성향</Text>
          <View style={styles.row}>
            {['비건', '논비건'].map((type) => (
              <TouchableOpacity key={type} onPress={() => setVeganType(type)}>
                <Text style={veganType === type ? styles.selected : styles.unselected}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {veganType === '논비건' && (
            <>
              <Text style={styles.label}>음식 카테고리 (최대 3개)</Text>
              <View style={styles.rowWrap}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryButton,
                      preferredFoods.includes(cat) && styles.selectedCategory,
                    ]}
                    onPress={() => toggleCategory(cat)}
                  >
                    <Text>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <TouchableOpacity style={styles.button} onPress={handleSignup}>
            <Text style={styles.buttonText}>회원가입</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.link}>로그인으로 돌아가기</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 18, fontWeight: 'bold', marginTop: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginVertical: 10,
  },
  inputHalf: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginRight: 5,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 10,
    gap: 10,
  },
  button: {
    backgroundColor: '#f90',
    padding: 12,
    alignItems: 'center',
    marginVertical: 8,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: '#ccc',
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
  selectedCategory: {
    backgroundColor: '#f3f3f3',
    borderColor: '#f90',
  },
});

export default Signup;
