import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal as RNModal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import backURL from '../api/backEndURL';

// 음식 옵션은 그대로 유지
const FOOD_OPTIONS = ['한식', '중식', '일식', '양식', '분식', '디저트', '기타'];

// 서버 URL - 환경에 맞게 변경하세요
// Android 에뮬레이터: 'http://10.0.2.2:10000'
// iOS 시뮬레이터 또는 실제 기기: 호스트 PC의 로컬 IP 주소 (예: 'http://192.168.x.x:10000')
const SERVER_URL = backURL;

// 모든 Alert를 대체하는 커스텀 모달 컴포넌트
const CustomAlertModal = ({ isVisible, title, message, onClose }) => (
  <RNModal
    animationType="fade"
    transparent={true}
    visible={isVisible}
    onRequestClose={onClose}
  >
    <View style={modalStyles.centeredView}>
      <View style={modalStyles.modalView}>
        <Text style={modalStyles.modalTitle}>{title}</Text>
        <Text style={modalStyles.modalText}>{message}</Text>
        <TouchableOpacity
          style={modalStyles.button}
          onPress={onClose}
        >
          <Text style={modalStyles.buttonText}>확인</Text>
        </TouchableOpacity>
      </View>
    </View>
  </RNModal>
);

const EditInfoScreen = ({ navigation }) => {
  // 사용자 프로필을 위한 상태 변수
  const [newNickName, setNewNickName] = useState('');
  const [originalNewNickName, setOriginalNewNickName] = useState(''); // 초기 닉네임을 저장하는 상태
  const [gender, setGender] = useState('');
  const [originalGender, setOriginalGender] = useState('');
  const [veganType, setVeganType] = useState('');
  const [originalVeganType, setOriginalVeganType] = useState('');
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [originalFoods, setOriginalFoods] = useState([]);
  const [tempFoods, setTempFoods] = useState([]);
  const [email, setEmail] = useState('');
  const [isNickNameAvailable, setIsNickNameAvailable] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // 비밀번호 변경을 위한 상태 변수
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // 커스텀 알림 모달을 위한 상태
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertModalContent, setAlertModalContent] = useState({ title: '', message: '', onClose: null });

  // 커스텀 알림 모달을 표시하는 함수
  const showAlert = (title, message, onClose = null) => {
    setAlertModalContent({ title, message, onClose });
    setAlertModalVisible(true);
  };

  // 컴포넌트 마운트 시 사용자 정보를 가져오는 useEffect
  useEffect(() => {
    const fetchUserInfo = async () => {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${SERVER_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const {
          email,
          nickName,
          gender,
          veganType,
          preferredFoods,
        } = res.data;

        setEmail(email);
        setNewNickName(nickName || '');
        setOriginalNewNickName(nickName || '');
        setGender(gender || '');
        setOriginalGender(gender || '');
        setVeganType(veganType || '');
        setOriginalVeganType(veganType || '');

        const cleanedFoods = Array.isArray(preferredFoods)
          ? preferredFoods.map((f) => f.trim())
          : [];
        setTempFoods(cleanedFoods);
        setOriginalFoods(cleanedFoods);
      } catch (err) {
        console.error('Failed to fetch user info:', err.message, err.response);
        showAlert('오류', '사용자 정보를 불러오는 데 실패했습니다.\n네트워크 연결을 확인하세요.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserInfo();
  }, []);

  // veganType 변경 시 선호 음식을 동기화하는 useEffect
  useEffect(() => {
    if (veganType === 'non-vegan') {
      setSelectedFoods(tempFoods);
    } else {
      setSelectedFoods([]);
    }
  }, [veganType, tempFoods]);

  // 음식 옵션을 토글하는 함수
  const toggleFoodOption = (food) => {
    setSelectedFoods((prev) => {
      if (prev.includes(food)) {
        return prev.filter((f) => f !== food);
      } else {
        if (prev.length >= 3) {
          showAlert('알림', '최대 3개의 카테고리만 선택할 수 있습니다.');
          return prev;
        }
        return [...prev, food];
      }
    });
  };

  // 닉네임 중복 확인 함수
  const checkNickNameDuplicate = async () => {
    const trimmedNick = newNickName.trim();

    if (!trimmedNick) {
      showAlert('확인', '닉네임을 입력해주세요.');
      return;
    }

    if (trimmedNick === originalNewNickName) {
      setIsNickNameAvailable(true);
      showAlert('확인', '현재 닉네임과 동일합니다.');
      return;
    }

    try {
      setIsLoading(true);
      console.log('--- Requesting nickname duplication check ---');
      console.log('Nickname to check:', trimmedNick);
      const res = await axios.get(`${SERVER_URL}/api/users/check-nickname`, {
        params: { nickName: trimmedNick },
      });

      const isDuplicate = res.data && typeof res.data === 'object' && res.data.isDuplicate;
      console.log('Server response for nickname check:', res.data);

      if (!isDuplicate) {
        setIsNickNameAvailable(true);
        showAlert('사용 가능', '사용 가능한 닉네임입니다.');
      } else {
        setIsNickNameAvailable(false);
        showAlert('중복', '이미 사용 중인 닉네임입니다.');
      }
    } catch (err) {
      console.error('Nickname duplication check error:', err.message, err.response);
      setIsNickNameAvailable(false);
      showAlert('오류', '닉네임 중복 확인에 실패했습니다.\n네트워크 연결을 확인하세요.');
    } finally {
      setIsLoading(false);
    }
  };

  // 양식 제출을 처리하는 함수
  const handleSubmit = async () => {
    if (isLoading) {
      return;
    }

    const trimmedNick = newNickName.trim();

    // 닉네임이 변경되었을 때만 중복 확인을 강제
    if (trimmedNick !== originalNewNickName && isNickNameAvailable !== true) {
      showAlert('닉네임 중복 확인', '닉네임 중복 확인을 해주세요.');
      return;
    }

    const token = await AsyncStorage.getItem('token');
    if (!token) {
      showAlert('오류', '로그인 정보가 만료되었습니다. 다시 로그인해주세요.');
      return;
    }

    setIsLoading(true);
    
    try {
      // 변경된 값만 포함하는 업데이트 객체 생성
      const updates = {};
      if (trimmedNick !== originalNewNickName) {
        // ⭐ 수정: 닉네임 업데이트 시 백엔드에서 요구하는 키로 변경합니다.
        // 이전 웹 코드에서 확인했듯이, 닉네임 업데이트 API는 'newNickName' 키를 사용합니다.
        updates.newNickName = trimmedNick;
      }
      if (gender !== originalGender) {
        updates.gender = gender;
      }
      if (veganType !== originalVeganType) {
        updates.veganType = veganType;
      }

      // 선호 음식 목록의 변경 사항 확인
      const newPreferredFoods = veganType === 'non-vegan' ? selectedFoods : [];
      if (JSON.stringify(newPreferredFoods) !== JSON.stringify(originalFoods)) {
        updates.preferredFoods = newPreferredFoods;
      }

      // 변경 사항이 없으면 API를 호출하지 않습니다
      if (Object.keys(updates).length === 0) {
        showAlert('알림', '변경 사항이 없습니다.');
        setIsLoading(false);
        return;
      }

      console.log('--- Profile Update Request ---');
      console.log('Data to be sent:', updates);

      // 변경된 데이터만 백엔드로 PUT 요청
      const res = await axios.put(
        `${SERVER_URL}/api/users/update-profile`,
        updates,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log('Server response after update:', res.data);
      
      // 서버 응답 또는 로컬 상태의 새 값으로 상태 업데이트
      const updatedNickName = res.data.nickName || trimmedNick;
      
      // 모든 상태 변수를 새 값으로 동기화
      setNewNickName(updatedNickName);
      setOriginalNewNickName(updatedNickName);
      setOriginalGender(gender);
      setOriginalVeganType(veganType);
      setOriginalFoods(newPreferredFoods);
      setIsNickNameAvailable(true); // 닉네임 사용 가능 상태 초기화
      
      showAlert('성공', '회원 정보가 수정되었습니다.', () => {
        // 필요하다면 여기서 뒤로가기 처리를 할 수 있습니다.
        // navigation.goBack();
        navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs', params: { screen: '마이페이지' } }],
        });

      });
      
    } catch (error) {
      console.error('Failed to update user info:', error.message, error.response);
      const msg = error.response?.data?.message || '알 수 없는 오류가 발생했습니다.';
      showAlert('수정 실패', `오류가 발생했습니다.\n서버 응답: ${msg}\n네트워크 연결 또는 서버 주소를 확인하세요.`);
      
      // 오류 발생 시 원래 닉네임으로 되돌리기
      setNewNickName(originalNewNickName);
      setIsNickNameAvailable(null); // 닉네임 확인 상태 초기화
      
    } finally {
      setIsLoading(false);
    }
  };

  // 비밀번호 변경을 처리하는 함수
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showAlert('오류', '모든 비밀번호 항목을 입력해주세요.');
      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert('오류', '새 비밀번호가 일치하지 않습니다.');
      return;
    }

    if (currentPassword === newPassword) {
      showAlert('오류', '새 비밀번호는 현재 비밀번호와 달라야 합니다.');
      return;
    }

    const token = await AsyncStorage.getItem('token');
    if (!token) {
        showAlert('오류', '로그인 정보가 만료되었습니다. 다시 로그인해주세요.');
        return;
    }

    setIsLoading(true);

    try {
      console.log('--- Requesting password change ---');
      await axios.post(
        `${SERVER_URL}/api/users/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Password change successful.');

      showAlert('성공', '비밀번호가 변경되었습니다.', () => {
        // 성공 시 모달 닫기 및 상태 초기화
        setShowPasswordModal(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      });
    } catch (error) {
      console.error('Failed to change password:', error.message, error.response);
      const msg = error.response?.data?.message || '알 수 없는 오류가 발생했습니다.';
      showAlert('에러', `비밀번호 변경 실패: ${msg}`);
    } finally {
      setIsLoading(false);
    }
  };

  // 로딩 표시기
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={{ marginTop: 10 }}>정보를 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>닉네임</Text>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={newNickName}
          onChangeText={(text) => {
            setNewNickName(text);
            setIsNickNameAvailable(null);
          }}
          placeholder="닉네임 입력"
        />
        <TouchableOpacity
          onPress={checkNickNameDuplicate}
          style={styles.checkBtn}
          disabled={isLoading || !newNickName.trim()}
        >
          <Text style={styles.checkBtnText}>중복 확인</Text>
        </TouchableOpacity>
      </View>
      {isNickNameAvailable !== null && (
        <Text style={isNickNameAvailable ? styles.statusTextSuccess : styles.statusTextFail}>
          {isNickNameAvailable ? '사용 가능한 닉네임입니다.' : '이미 사용 중인 닉네임입니다.'}
        </Text>
      )}

      <Text style={styles.label}>성별</Text>
      <View style={styles.optionRow}>
        {['남성', '여성', '선택 안 함'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.optionBtn, gender === option && styles.optionSelected]}
            onPress={() => setGender(option)}
          >
            <Text style={[styles.optionText, gender === option && { color: '#fff' }]}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>음식 성향</Text>
      <View style={styles.optionRow}>
        {[{ label: '비건', value: 'vegan' }, { label: '논비건', value: 'non-vegan' }].map(
          (option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.optionBtn,
                veganType === option.value && styles.optionSelected,
              ]}
              onPress={() => setVeganType(option.value)}
            >
              <Text style={[styles.optionText, veganType === option.value && { color: '#fff' }]}>{option.label}</Text>
            </TouchableOpacity>
          )
        )}
      </View>

      {veganType === 'non-vegan' && (
        <>
          <Text style={styles.label}>선호 음식 카테고리</Text>
          <View style={styles.foodRow}>
            {FOOD_OPTIONS.map((food) => (
              <TouchableOpacity
                key={food}
                style={[
                  styles.foodBtn,
                  selectedFoods.includes(food) && styles.foodSelected,
                ]}
                onPress={() => toggleFoodOption(food)}
              >
                <Text
                  style={[
                    styles.foodText,
                    selectedFoods.includes(food) && styles.foodTextSelected,
                  ]}
                >
                  {food}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <TouchableOpacity
        style={styles.submitBtn}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>정보 수정</Text>
        )}
      </TouchableOpacity>


      <CustomAlertModal
        isVisible={alertModalVisible}
        title={alertModalContent.title}
        message={alertModalContent.message}
        onClose={() => {
          setAlertModalVisible(false);
          if (alertModalContent.onClose) {
            alertModalContent.onClose();
          }
        }}
      />
    </ScrollView>
  );
};

export default EditInfoScreen;

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginBottom: 16,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkBtn: {
    backgroundColor: '#f90',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginLeft: 8,
    borderRadius: 6,
  },
  checkBtnText: { color: '#fff', fontSize: 14 },
  statusTextSuccess: {
    color: '#f90',
    marginBottom: 10,
    fontSize: 12,
    marginTop: -10,
  },
  statusTextFail: {
    color: '#dc3545',
    marginBottom: 10,
    fontSize: 12,
    marginTop: -10,
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  optionBtn: {
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#aaa',
    marginRight: 10,
    marginBottom: 10,
  },
  optionSelected: { backgroundColor: '#f90', borderColor: '#f90' },
  optionText: { color: '#000' },
  foodRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  foodBtn: {
    padding: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#aaa',
    marginRight: 8,
    marginBottom: 8,
  },
  foodSelected: { backgroundColor: '#f90', borderColor: '#f90' },
  foodText: { color: '#333' },
  foodTextSelected: { color: '#fff' },
  submitBtn: {
    backgroundColor: '#f90',
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
  },
  submitText: { color: '#fff', fontWeight: 'bold' },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#00000088',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
  button: {
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    backgroundColor: '#f90',
    minWidth: 100,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
