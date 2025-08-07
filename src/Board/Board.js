import React, { useLayoutEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import BoardCard from './BoardCard';
import backURL from '../api/backEndURL';

const BoardScreen = ({ navigation }) => {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('레시피 공유');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [myPostFilter, setMyPostFilter] = useState('내가 쓴 글');
  const [userEmail, setUserEmail] = useState('');

  const [tabs, setTabs] = useState(['레시피 공유', '질문', '아기','내 게시물']);
  const recipeCategories = ['전체', '한식', '중식', '일식', '양식', '디저트'];
  const babyCategories = ['(아기)전체', '(아기)이유식', '(아기)밥'];
  const myPostFilters = ['내가 쓴 글', '저장한 글'];

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      const email = await AsyncStorage.getItem('email');

      if(token){
        setTabs(['레시피 공유', '질문', '아기','내 게시물'])
      }else if(!token){
        setTabs(['레시피 공유', '질문', '아기'])
      }
      
      setUserEmail(email || '');
      const response = await axios.get(`${backURL}/api/board`, {
        headers: { Authorization: `Bearer ${token}`, email },
      });
      const sorted = (response.data.data || []).sort(
        (a, b) => new Date(b.writingTime) - new Date(a.writingTime)
      );
      setBoards(sorted);
    } catch (error) {
      console.error('게시판 불러오기 오류:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBoards();
    }, [])
  );

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const filteredBoards = boards.filter((b) => {
    if (activeTab === '레시피 공유') {
      const recipeOnly = ['한식', '중식', '일식', '양식', '디저트'];
      if (selectedCategory === '전체' || selectedCategory === '') {
        return recipeOnly.includes(b.category);
      }
      return b.category === selectedCategory;
    }
    if (activeTab === '질문') return b.category === '질문';
    if (activeTab === '아기') return babyCategories.includes(b.category);
    if (activeTab === '내 게시물') {
      if (myPostFilter === '내가 쓴 글') return b.email === userEmail;
      if (myPostFilter === '저장한 글') return b.isSaved === true;
    }
    return true;
  });

  if (loading) return <ActivityIndicator size="large" color="#FFA500" style={{ marginTop: 50 }} />;

  return (
    <View style={{ flex: 1 }}>
      {/* 🔸 커스텀 헤더 */}
      <View style={styles.customHeader}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>게시판</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('게시글 검색')} style={styles.icon}>
              <Ionicons name="search" size={24} color="black" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('글쓰기')} style={styles.icon}>
              <Ionicons name="create-outline" size={24} color="black" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setSelectedCategory('');
              }}
              style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 🔸 필터 영역 */}
      {activeTab === '레시피 공유' && (
        <Picker selectedValue={selectedCategory} onValueChange={setSelectedCategory} style={styles.picker}>
          {recipeCategories.map((cat) => <Picker.Item key={cat} label={cat} value={cat} />)}
        </Picker>
      )}
      {activeTab === '아기' && (
        <Picker selectedValue={selectedCategory} onValueChange={setSelectedCategory} style={styles.picker}>
          {babyCategories.map((cat) => <Picker.Item key={cat} label={cat} value={cat} />)}
        </Picker>
      )}
      {activeTab === '내 게시물' && (
        <View style={styles.myPostFilter}>
          {myPostFilters.map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setMyPostFilter(filter)}
              style={[styles.filterButton, myPostFilter === filter && styles.filterButtonActive]}
            >
              <Text style={myPostFilter === filter ? styles.filterTextActive : styles.filterText}>{filter}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={filteredBoards}
        keyExtractor={(item) => item.id.toString()}
        style={{marginTop: 10}}
        renderItem={({ item }) => (
          <BoardCard
            item={item}
            onPress={() => navigation.navigate('게시글 상세', { id: item.id })}
          />
        )}
        contentContainerStyle={styles.container}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
      />
    </View>
  );
};

export default BoardScreen;

const styles = StyleSheet.create({
  customHeader: {
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 10,
    backgroundColor: '#fff',
    elevation: 4,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  headerIcons: {
    flexDirection: 'row',
    position: 'absolute',
    right: 0,
  },
  icon: {
    marginLeft: 12,
    paddingRight: 8,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  tabButton: {
    marginHorizontal: 8,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  tabButtonActive: {
    borderColor: '#FFA500',
  },
  tabText: {
    fontSize: 14,
    color: '#aaa',
  },
  tabTextActive: {
    color: 'black',
    fontWeight: 'bold',
  },
  picker: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  myPostFilter: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 10,
  },
  filterButton: {
    padding: 8,
    marginHorizontal: 6,
    borderRadius: 20,
    backgroundColor: '#eee',
  },
  filterButtonActive: {
    backgroundColor: '#FFA500',
  },
  filterText: {
    color: '#444',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  container: {
    paddingHorizontal: 12,
    paddingBottom: 80,
  },
});
