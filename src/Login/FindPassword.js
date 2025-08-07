import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator, // 로딩 인디케이터 추가
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import backURL from '../api/backEndURL';

// 백엔드 API 기본 URL (Signup 및 LoginScreen 컴포넌트에서 사용된 것과 동일)
const API_BASE_URL = backURL;

// 재사용 가능한 라디오 버튼 컴포넌트
const RadioOption = ({ label, value, selectedValue, onValueChange }) => (
  <TouchableOpacity
    style={styles.radioOption}
    onPress={() => onValueChange(value)}
  >
    <View style={[styles.radioCircle, selectedValue === value && styles.selectedRadioCircle]}>
      {selectedValue === value && <View style={styles.radioInnerCircle} />}
    </View>
    <Text style={styles.radioLabel}>{label}</Text>
  </TouchableOpacity>
);

const Find_Password = () => {
  const navigation = useNavigation(); // useNavigation 훅 사용

  // 비밀번호 찾기 상태
  const [findPwMethod, setFindPwMethod] = useState('email');
  const [findPwEmail, setFindPwEmail] = useState('');
  const [findPwVerificationCode, setFindPwVerificationCode] = useState('');
  const [isFindPwCodeSent, setIsFindPwCodeSent] = useState(false);
  const [findPwMessage, setFindPwMessage] = useState('');
  const [isSendingFindPwCode, setIsSendingFindPwCode] = useState(false);
  const [isVerifyingFindPwCode, setIsVerifyingFindPwCode] = useState(false);


  // 이메일 유효성 검사 함수
  const isValidEmail = (email) => {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
  };

  // --- 비밀번호 찾기 관련 함수 ---
  const handleSendFindPwVerificationCode = async () => {
    if (!findPwEmail.trim()) { // .trim() 추가하여 공백 문자열 검사
      setFindPwMessage('이메일 주소를 입력해주세요.');
      return;
    }
    if (!isValidEmail(findPwEmail)) {
      setFindPwMessage('유효한 이메일 주소를 입력해주세요.');
      return;
    }

    setIsSendingFindPwCode(true);
    setFindPwMessage('인증번호를 발송 중입니다...');
    try {
      // **AxiosInstance 대신 직접 axios.post 사용**
      const response = await axios.post(`${API_BASE_URL}/api/email/send-pw-reset-code`, { email: findPwEmail });
      if (response.data.success) {
        setFindPwMessage('인증번호가 성공적으로 발송되었습니다. 이메일을 확인해주세요.');
        setIsFindPwCodeSent(true);
      } else {
        setFindPwMessage(response.data.message || '인증번호 발송에 실패했습니다. 이메일이 올바른지 확인해주세요.');
      }
    } catch (error) {
      console.error('비밀번호 찾기 인증 코드 발송 오류:', error);
      if (axios.isAxiosError(error) && error.response) { // AxiosError 체크
        setFindPwMessage(error.response.data.message || '서버 오류로 인증번호 발송에 실패했습니다.');
      } else {
        setFindPwMessage('네트워크 오류 또는 서버에 연결할 수 없습니다.');
      }
    } finally {
      setIsSendingFindPwCode(false);
    }
  };

  const handleVerifyFindPwCodeAndNavigate = async () => {
    if (!findPwVerificationCode.trim()) {
      setFindPwMessage('인증번호를 입력해주세요.');
      return;
    }

    setIsVerifyingFindPwCode(true);
    setFindPwMessage('인증번호를 확인 중입니다...');
    try {
      // **AxiosInstance 대신 직접 axios.post 사용**
      const verifyResponse = await axios.post(`${API_BASE_URL}/api/email/verify-pw-reset-code`, { email: findPwEmail, code: findPwVerificationCode });

      if (verifyResponse.data.success) {
        setFindPwMessage('이메일 인증에 성공했습니다. 비밀번호 재설정 페이지로 이동합니다.');
        Alert.alert('성공', '이메일 인증에 성공했습니다. 비밀번호를 재설정해주세요.'); // React Native Alert 사용
        
        // 인증 성공 시, 비밀번호 재설정 페이지로 email과 verificationCode를 params로 전달
        navigation.navigate('RebuildPassword', {
          email: findPwEmail,
          verificationCode: findPwVerificationCode
        });
      } else {
        setFindPwMessage(verifyResponse.data.message || '인증번호가 유효하지 않거나 만료되었습니다.');
      }
    } catch (error) {
      console.error('비밀번호 찾기 코드 검증 오류:', error);
      if (axios.isAxiosError(error) && error.response) { // AxiosError 체크
        setFindPwMessage(error.response.data.message || '인증번호 확인 중 서버 오류가 발생했습니다.');
      } else {
        setFindPwMessage('인증번호 확인 중 네트워크 오류가 발생했습니다.');
      }
    } finally {
      setIsVerifyingFindPwCode(false);
    }
  };


  return (
    <View style={styles.container}>
      {/* 비밀번호 찾기 섹션 */}
      <View style={styles.contentSection}>
        <Text style={styles.sectionTitle}>비밀번호 찾기</Text>
        <View style={styles.radioGroup}>
          <RadioOption
            label="본인 확인 이메일 인증"
            value="email"
            selectedValue={findPwMethod}
            onValueChange={setFindPwMethod}
          />
        </View>

        {findPwMethod === 'email' && (
          <>
            <View style={styles.inputGroup}>
              <TextInput
                style={[styles.inputField, styles.fullWidthInput]}
                placeholder="가입 시 등록한 이메일 주소"
                value={findPwEmail}
                onChangeText={setFindPwEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isFindPwCodeSent} // 인증번호 발송 후에는 수정 불가
              />
              <TouchableOpacity
                style={[styles.button, (isSendingFindPwCode || isFindPwCodeSent) && styles.disabledButton]}
                onPress={handleSendFindPwVerificationCode}
                disabled={isSendingFindPwCode || isFindPwCodeSent}
              >
                {isSendingFindPwCode ? (
                  <ActivityIndicator color="#fff" /> // 로딩 인디케이터
                ) : (
                  <Text style={styles.buttonText}>{isFindPwCodeSent ? '재전송' : '인증번호 받기'}</Text>
                )}
              </TouchableOpacity>
            </View>
            {findPwMessage ? <Text style={styles.smallText}>{findPwMessage}</Text> : null}

            {isFindPwCodeSent && (
              <>
                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.inputField, styles.fullWidthInput]}
                    placeholder="인증번호 입력"
                    value={findPwVerificationCode}
                    onChangeText={setFindPwVerificationCode}
                    keyboardType="numeric" // 숫자 키패드 유도
                  />
                </View>
                <TouchableOpacity
                  style={[styles.button, isVerifyingFindPwCode && styles.disabledButton]}
                  onPress={handleVerifyFindPwCodeAndNavigate}
                  disabled={isVerifyingFindPwCode}
                >
                  {isVerifyingFindPwCode ? (
                    <ActivityIndicator color="#fff" /> // 로딩 인디케이터
                  ) : (
                    <Text style={styles.buttonText}>비밀번호 재설정</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8', // 배경색
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentSection: {
    width: '100%',
    maxWidth: 500, // 웹 버전의 max-width에 상응
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5, // Android 그림자
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  radioGroup: {
    marginBottom: 20,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 5,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedRadioCircle: {
    borderColor: '#007bff',
  },
  radioInnerCircle: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#007bff',
  },
  radioLabel: {
    fontSize: 16,
    color: '#333',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10, // RN 0.71 이상에서 지원, 이전 버전은 marginRight/marginLeft 사용
  },
  inputField: {
    flex: 1, // $fullWidth와 유사한 효과
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  fullWidthInput: {
    flex: 1, // 항상 전체 너비를 차지하도록
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#007bff',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100, // 버튼 최소 너비
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#cccccc',
  },
  smallText: {
    fontSize: 14,
    color: '#777',
    marginTop: -5, // inputGroup의 marginBottom을 고려하여 조정
    marginBottom: 10,
    textAlign: 'left', // 텍스트 중앙 정렬이 아닌 왼쪽 정렬
  },
});

export default Find_Password;