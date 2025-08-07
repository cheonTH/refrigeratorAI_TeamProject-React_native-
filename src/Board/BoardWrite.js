// BoardWrite.js (전체)
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import backURL from '../api/backEndURL';

const BoardWrite = ({ navigation }) => {
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [cookingTime, setCookingTime] = useState('');
  const [mainImage, setMainImage] = useState(null);
  const [steps, setSteps] = useState([{ text: '', image: null }]);

  const pickImage = async (onPick) => {
    try {
      const permission = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        const requestResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!requestResult.granted) {
          Alert.alert('권한 필요', '이미지 업로드를 위해 사진 접근 권한이 필요합니다.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        onPick(base64Image);
      }
    } catch (error) {
      console.error('이미지 선택 오류:', error);
      Alert.alert('오류', '이미지를 선택하는 도중 문제가 발생했습니다.');
    }
  };

  const handleAddStep = () => {
    setSteps([...steps, { text: '', image: null }]);
  };

  const handleRemoveStep = (index) => {
    if (index === 0) return Alert.alert('첫 번째 설명은 삭제할 수 없습니다.');
    const updatedSteps = steps.filter((_, i) => i !== index);
    setSteps(updatedSteps);
  };

  const handleSubmit = async () => {
    if (
      category !== '질문' &&
      (!title || !ingredients || !mainImage || !difficulty || !cookingTime)
    ) {
      return Alert.alert('모든 필드를 입력해주세요.');
    }

    const email = await AsyncStorage.getItem('email');
    const nickName = await AsyncStorage.getItem('nickName');
    const token = await AsyncStorage.getItem('token');

    if (!email || !nickName || !token) {
      return Alert.alert('로그인 정보가 없습니다.');
    }

    const newPost = {
      title,
      content: category === '질문' ? ingredients : '',
      ingredients,
      imageUrls: mainImage ? [mainImage] : [],
      difficulty,
      cookingTime,
      category,
      recipeSteps: steps.map(step => ({ text: step.text, imageUrl: step.image })),
      likeCount: 0,
      isLiked: false,
      email,
      nickName,
    };

    try {
      await axios.post(`${backURL}/api/board`, newPost, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('게시글이 등록되었습니다.');
      navigation.goBack();
    } catch (err) {
      console.error('게시글 등록 실패:', err);
      Alert.alert('게시글 등록에 실패했습니다.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>카테고리</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
        {['한식', '중식', '일식', '양식', '디저트', '(아기)이유식', '(아기)밥', '질문'].map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryButton, category === cat && styles.categorySelected]}
            onPress={() => setCategory(cat)}
          >
            <Text style={styles.categoryText}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TextInput
        style={styles.input}
        placeholder="제목"
        value={title}
        onChangeText={setTitle}
      />

      {category !== '질문' && (
        <>
          <TextInput
            style={[styles.input, { height: 100 }]}
            placeholder="재료 (예: 감자 2개, 당근 1개)"
            value={ingredients}
            onChangeText={setIngredients}
            multiline
          />

          <TouchableOpacity style={styles.uploadBtn} onPress={() => pickImage(setMainImage)}>
            <Text style={styles.uploadText}>대표 이미지 업로드</Text>
          </TouchableOpacity>
          {mainImage && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: mainImage }} style={styles.preview} />
              <TouchableOpacity
                style={styles.removeIcon}
                onPress={() => setMainImage(null)}
              >
                <Text style={styles.removeText}>X</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.label}>난이도</Text>
          <View style={styles.radioRow}>
            {['상', '중', '하'].map((level) => (
              <TouchableOpacity
                key={level}
                style={[styles.radioBtn, difficulty === level && styles.radioSelected]}
                onPress={() => setDifficulty(level)}
              >
                <Text>{level}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="요리 시간 (분)"
            value={cookingTime}
            onChangeText={setCookingTime}
            keyboardType="numeric"
          />

          <Text style={styles.label}>레시피 설명</Text>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepBlock}>
              <TextInput
                style={styles.stepInput}
                placeholder={`Step ${index + 1} 설명`}
                value={step.text}
                onChangeText={(text) => {
                  const newSteps = [...steps];
                  newSteps[index].text = text;
                  setSteps(newSteps);
                }}
                multiline
              />
              <TouchableOpacity
                onPress={() =>
                  pickImage((img) => {
                    const newSteps = [...steps];
                    newSteps[index].image = img;
                    setSteps(newSteps);
                  })
                }
              >
                <Text style={styles.uploadText}>이미지 업로드</Text>
              </TouchableOpacity>
              {step.image && (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: step.image }} style={styles.previewSmall} />
                  <TouchableOpacity
                    style={styles.removeIcon}
                    onPress={() => {
                      const newSteps = [...steps];
                      newSteps[index].image = null;
                      setSteps(newSteps);
                    }}
                  >
                    <Text style={styles.removeText}>X</Text>
                  </TouchableOpacity>
                </View>
              )}
              {index !== 0 && (
                <TouchableOpacity onPress={() => handleRemoveStep(index)}>
                  <Text style={styles.removeText}>삭제</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity onPress={handleAddStep} style={styles.addStepBtn}>
            <Text style={styles.addStepText}>설명 추가</Text>
          </TouchableOpacity>
        </>
      )}

      {category === '질문' && (
        <>
          <TextInput
            style={[styles.input, { height: 120 }]}
            placeholder="질문 내용을 입력해주세요"
            value={ingredients}
            onChangeText={setIngredients}
            multiline
          />
          <TouchableOpacity onPress={() => pickImage(setMainImage)}>
            <Text style={styles.uploadText}>이미지 업로드</Text>
          </TouchableOpacity>
          {mainImage && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: mainImage }} style={styles.preview} />
              <TouchableOpacity
                style={styles.removeIcon}
                onPress={() => setMainImage(null)}
              >
                <Text style={styles.removeText}>X</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      <TouchableOpacity onPress={handleSubmit} style={styles.submitBtn}>
        <Text style={styles.submitText}>작성 완료</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default BoardWrite;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fafafa',
  },
  label: {
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  categoryButton: {
    backgroundColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  categorySelected: {
    backgroundColor: '#ffc06d',
  },
  categoryText: {
    fontSize: 14,
  },
  input: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 12,
  },
  uploadBtn: {
    marginBottom: 8,
  },
  uploadText: {
    color: '#ff9900',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  removeIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 6,
    paddingVertical: 2,
    elevation: 3,
  },
  removeText: {
    color: '#ff4444',
    fontWeight: 'bold',
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  previewSmall: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginTop: 6,
  },
  radioRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  radioBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#eee',
    marginRight: 8,
  },
  radioSelected: {
    backgroundColor: '#ffc06d',
  },
  stepBlock: {
    marginBottom: 16,
  },
  stepInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    minHeight: 80,
    marginBottom: 6,
  },
  addStepBtn: {
    backgroundColor: '#ffc06d',
    padding: 10,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  addStepText: {
    fontWeight: 'bold',
    color: '#fff',
  },
  submitBtn: {
    backgroundColor: '#ff9900',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
