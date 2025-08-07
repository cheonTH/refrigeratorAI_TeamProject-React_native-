import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert, // React Native의 Alert 사용
  ActivityIndicator, // 로딩 인디케이터 추가
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native"; // react-navigation 사용
import axios from "axios"; // AxiosInstance 대신 직접 axios 임포트

// 백엔드 API 기본 URL (다른 컴포넌트와 일관성을 위해 추가)
const API_BASE_URL = backURL;

const RebuildPassword = () => {
  const navigation = useNavigation();
  const route = useRoute(); // useRoute 훅을 사용하여 파라미터 가져오기

  // FindIdPassword에서 전달된 파라미터 가져오기
  const { email: userEmail, verificationCode: userVerificationCode } = route.params || {};

  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordConfirmError, setPasswordConfirmError] = useState('');
  const [passwordConfirmSuccess, setPasswordConfirmSuccess] = useState('');
  const [message, setMessage] = useState(''); // 성공/오류 메시지
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [loading, setLoading] = useState(false); // 로딩 상태

  const validateNewPassword = () => {
    const passwordRegex = /^(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,20}$/;

    if (!newPassword.trim()) {
      setPasswordError("비밀번호를 입력해 주세요");
      return false;
    } else if (!passwordRegex.test(newPassword)) {
      setPasswordError("비밀번호는 8~20자, 특수문자(!@#$%^&*)를 포함해야 합니다");
      return false;
    } else {
      setPasswordError("");
      return true;
    }
  };

  const validateConfirmNewPassword = () => {
    const isPasswordValid = validateNewPassword(); // 새 비밀번호 유효성 먼저 검사

    if (!newPasswordConfirm.trim()) {
      setPasswordConfirmError("비밀번호 확인을 입력해 주세요");
      setPasswordConfirmSuccess('');
      return false;
    } else if (newPassword !== newPasswordConfirm) {
      setPasswordConfirmError("비밀번호가 일치하지 않습니다");
      setPasswordConfirmSuccess('');
      return false;
    } else if (!isPasswordValid) { // 새 비밀번호가 유효하지 않으면 확인도 유효하지 않음
      setPasswordConfirmError("조건에 맞지 않는 비밀번호 입니다.");
      setPasswordConfirmSuccess("");
      return false;
    } else {
      setPasswordConfirmError("");
      setPasswordConfirmSuccess("비밀번호가 일치합니다.");
      return true;
    }
  };

  const handleSubmit = async () => {
    setMessage(''); // 메시지 초기화
    setMessageType('');
    setLoading(true);

    const isNewPasswordValid = validateNewPassword();
    const isConfirmNewPasswordValid = validateConfirmNewPassword();

    if (!isNewPasswordValid || !isConfirmNewPasswordValid) {
      setLoading(false);
      setMessage("모든 필수 항목을 올바르게 입력해주세요.");
      setMessageType('error');
      Alert.alert("입력 오류", "모든 필수 항목을 올바르게 입력해주세요."); // RN Alert
      return;
    }

    if (!userEmail || !userVerificationCode) {
      setLoading(false);
      setMessage("이메일 또는 인증 코드가 유효하지 않습니다. 다시 시도해주세요.");
      setMessageType('error');
      Alert.alert("오류", "이메일 또는 인증 코드가 유효하지 않습니다. 다시 시도해주세요."); // RN Alert
      return;
    }

    try {
      const payload = {
        email: userEmail,
        verificationCode: userVerificationCode,
        newPassword: newPassword
      };

      // AxiosInstance 대신 직접 axios.post 사용
      const response = await axios.post(`${API_BASE_URL}/api/users/reset-password`, payload);

      const data = response.data;

      if (response.status === 200 && data.success) {
        setMessage("비밀번호가 성공적으로 재설정되었습니다. 이제 새 비밀번호로 로그인할 수 있습니다.");
        setMessageType('success');
        Alert.alert("성공", "비밀번호가 성공적으로 재설정되었습니다. 이제 새 비밀번호로 로그인할 수 있습니다."); // RN Alert
        
        setTimeout(() => {
          navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }); // 'Login'은 스택 내의 로그인 화면 이름이어야 합니다.
        }, 1000); // 1초 후 이동
      } else {
        setMessage(data.message || "비밀번호 재설정에 실패했습니다.");
        setMessageType('error');
        Alert.alert("실패", data.message || "비밀번호 재설정에 실패했습니다."); // RN Alert
      }
    } catch (error) {
      // Axios 에러 처리 강화
      if (axios.isAxiosError(error) && error.response) {
        setMessage(error.response.data.message || "서버 오류로 비밀번호 재설정에 실패했습니다.");
        Alert.alert("오류", error.response.data.message || "서버 오류로 비밀번호 재설정에 실패했습니다.");
      } else if (error.message) {
        setMessage(`비밀번호 재설정 중 오류가 발생했습니다: ${error.message}`);
        Alert.alert("오류", `비밀번호 재설정 중 오류가 발생했습니다: ${error.message}`);
      } else {
        setMessage("비밀번호 재설정 중 알 수 없는 오류가 발생했습니다.");
        Alert.alert("오류", "비밀번호 재설정 중 알 수 없는 오류가 발생했습니다.");
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>비밀번호 재설정</Text>

      {/* 메시지 표시 */}
      {message ? (
        <Text style={messageType === 'error' ? styles.errorMessage : styles.successMessage}>
          {message}
        </Text>
      ) : null}

      <View style={styles.inputGroup}>
        <Text style={styles.label}>비밀번호</Text>
        <TextInput
          style={styles.input}
          secureTextEntry // 비밀번호 숨김
          placeholder="비밀번호는 8~20자, 특수문자를 포함해야 합니다."
          value={newPassword}
          onChangeText={setNewPassword}
          onBlur={validateNewPassword}
        />
        {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>비밀번호 확인</Text>
        <TextInput
          style={styles.input}
          secureTextEntry // 비밀번호 숨김
          placeholder="비밀번호 확인"
          value={newPasswordConfirm}
          onChangeText={setNewPasswordConfirm}
          onBlur={validateConfirmNewPassword}
        />
        {passwordConfirmError ? (
          <Text style={styles.errorText}>{passwordConfirmError}</Text>
        ) : (
          passwordConfirmSuccess ? <Text style={styles.successText}>{passwordConfirmSuccess}</Text> : null
        )}
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>저장</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.buttonSecondary} onPress={() => {navigation.navigate('MainTabs', { screen: '로그인',});}}>
        <Text style={styles.buttonTextSecondary}>로그인 페이지로 돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    maxWidth: 800,
    marginHorizontal: 'auto', // 웹의 margin: auto와 유사
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5, // Android 그림자
    justifyContent: 'center', // 세로 중앙 정렬
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16, // RN은 웹보다 기본 폰트 크기가 작으므로 조정
    marginBottom: 4,
    fontWeight: 'bold', // Label에 bold 추가
  },
  input: {
    width: '100%',
    padding: 12,
    marginBottom: 12, // InputGroup 내에서 간격 조정
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#fff', // 배경색 추가
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#007bff',
    color: 'white',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 16, // RN 버튼 텍스트 크기
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10, // 버튼 간격
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#cccccc',
  },
  buttonSecondary: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#6c757d', // 회색 계열
    color: 'white',
    borderRadius: 4,
    fontSize: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonTextSecondary: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -8,
    marginBottom: 8,
  },
  successText: {
    color: 'green',
    fontSize: 12,
    marginTop: -8,
    marginBottom: 8,
  },
  // 로딩 인디케이터 스타일 (필요시 추가)
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RebuildPassword;