import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Image, Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import backURL from '../api/backEndURL';

const BoardEditScreen = ({ route, navigation }) => {
  const { boardId } = route.params;
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [cookingTime, setCookingTime] = useState('');
  const [mainImage, setMainImage] = useState(null);
  const [steps, setSteps] = useState([{ text: '', image: null }]);

  useEffect(() => {
    fetchBoardData();
  }, []);

  const fetchBoardData = async () => {
    try {
      const res = await axios.get(`${backURL}/api/board/${boardId}`);
      const data = res.data;
      setCategory(data.category || '');
      setEmail(data.email || '');
      setTitle(data.title || '');
      setIngredients(data.ingredients || '');
      setDifficulty(data.difficulty || '');
      setCookingTime(data.cookingTime?.toString() || '');
      setMainImage(data.imageUrls?.[0] || '');
      setSteps(
        data.recipeSteps?.map(step => ({
          text: step.text,
          image: step.imageUrl
        })) || [{ text: '', image: null }]
      );
    } catch (err) {
      console.error('게시글 불러오기 실패:', err);
      Alert.alert('불러오기 실패', '게시글 데이터를 불러오지 못했습니다.');
    }
  };

  const pickImage = async (onPick) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('권한 필요', '사진 접근 권한이 필요합니다.');
      return;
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
  };

  const handleUpdate = async () => {
    if (category !== '질문' &&
      (!title || !ingredients || !mainImage || !difficulty || !cookingTime)
    ) {
      return Alert.alert('모든 필드를 입력해주세요.');
    }

    const token = await AsyncStorage.getItem('token');

    const updatedPost = {
      title,
      email,
      content: category === '질문' ? ingredients : '',
      ingredients,
      imageUrls: mainImage ? [mainImage] : [],
      difficulty,
      cookingTime: Number(cookingTime) || 0,
      category,
      recipeStepsJson: JSON.stringify(
        steps.map(step => ({
          text: step.text,
          imageUrl: step.image,
        }))
      ),
    };


    try {
      await axios.put(`${backURL}/api/board/${boardId}`, updatedPost, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('게시글이 수정되었습니다.');
      navigation.goBack();
    } catch (err) {
      console.error('게시글 수정 실패:', err.response?.data || err);
      Alert.alert('수정 실패', '게시글 수정에 실패했습니다.');
    }
  };


  const handleAddStep = () => {
    setSteps([...steps, { text: '', image: null }]);
  };

  const handleRemoveStep = (index) => {
    if (index === 0) return Alert.alert('첫 번째 설명은 삭제할 수 없습니다.');
    const newSteps = steps.filter((_, i) => i !== index);
    setSteps(newSteps);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>카테고리</Text>
      <ScrollView horizontal style={styles.categoryRow}>
        {['한식', '중식', '일식', '양식', '디저트', '(아기)이유식', '(아기)밥', '질문'].map(cat => (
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
            placeholder="재료"
            value={ingredients}
            onChangeText={setIngredients}
            multiline
          />

          <TouchableOpacity style={styles.uploadBtn} onPress={() => pickImage(setMainImage)}>
            <Text style={styles.uploadText}>대표 이미지 변경</Text>
          </TouchableOpacity>

          {mainImage && (
            <View style={styles.imageWithRemove}>
              <Image source={{ uri: mainImage }} style={styles.preview} />
              <TouchableOpacity onPress={() => setMainImage(null)} style={styles.removeIcon}>
                <Text style={styles.removeIconText}>❌</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.label}>난이도</Text>
          <View style={styles.radioRow}>
            {['상', '중', '하'].map(level => (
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
                placeholder={`Step ${index + 1}`}
                value={step.text}
                onChangeText={(text) => {
                  const updated = [...steps];
                  updated[index].text = text;
                  setSteps(updated);
                }}
                multiline
              />
              <TouchableOpacity
                onPress={() => pickImage((img) => {
                  const updated = [...steps];
                  updated[index].image = img;
                  setSteps(updated);
                })}
              >
                <Text style={styles.uploadText}>이미지 업로드</Text>
              </TouchableOpacity>
              {step.image && (
                <View style={styles.imageWithRemove}>
                  <Image source={{ uri: step.image }} style={styles.previewSmall} />
                  <TouchableOpacity
                    onPress={() => {
                      const updated = [...steps];
                      updated[index].image = null;
                      setSteps(updated);
                    }}
                    style={styles.removeIcon}
                  >
                    <Text style={styles.removeIconText}>❌</Text>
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
        <TextInput
          style={[styles.input, { height: 120 }]}
          placeholder="질문 내용을 입력해주세요"
          value={ingredients}
          onChangeText={setIngredients}
          multiline
        />
      )}

      <TouchableOpacity onPress={handleUpdate} style={styles.submitBtn}>
        <Text style={styles.submitText}>수정 완료</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default BoardEditScreen;

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fafafa' },
  label: { fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
  categoryRow: { flexDirection: 'row', marginBottom: 16 },
  categoryButton: { backgroundColor: '#eee', padding: 10, borderRadius: 20, marginRight: 8 },
  categorySelected: { backgroundColor: '#ffc06d' },
  categoryText: { fontSize: 14 },
  input: {
    backgroundColor: '#fff', padding: 10, borderRadius: 6,
    borderWidth: 1, borderColor: '#ccc', marginBottom: 12,
  },
  uploadBtn: { marginBottom: 8 },
  uploadText: { color: '#ff9900' },
  imageWithRemove: {
    position: 'relative',
    marginBottom: 8,
  },
  removeIcon: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  removeIconText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  preview: { width: '100%', height: 200, borderRadius: 8 },
  previewSmall: { width: '100%', height: 150, borderRadius: 8, marginTop: 6 },
  radioRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  radioBtn: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16,
    backgroundColor: '#eee', marginRight: 8,
  },
  radioSelected: { backgroundColor: '#ffc06d' },
  stepBlock: { marginBottom: 16 },
  stepInput: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc',
    padding: 10, borderRadius: 6, minHeight: 80, marginBottom: 6,
  },
  addStepBtn: {
    backgroundColor: '#ffc06d', padding: 10, borderRadius: 6,
    alignSelf: 'flex-start', marginBottom: 20,
  },
  addStepText: { fontWeight: 'bold', color: '#fff' },
  removeText: { color: '#ff4444', fontWeight: 'bold' },
  submitBtn: {
    backgroundColor: '#ff9900', padding: 14, borderRadius: 8,
    alignItems: 'center',
  },
  submitText: { color: '#fff', fontWeight: 'bold' },
});
