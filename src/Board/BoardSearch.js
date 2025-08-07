import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import BoardCard from './BoardCard';
import backURL from '../api/backEndURL';

const BoardSearch = ({ navigation }) => {
  const [keyword, setKeyword] = useState('');
  const [allBoards, setAllBoards] = useState([]); // 전체 게시글
  const [filteredBoards, setFilteredBoards] = useState(null); // 검색 결과: 초기에는 null

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const response = await axios.get(`${backURL}/api/board`);
        setAllBoards(response.data.data); // 전체 데이터 저장
      } catch (error) {
        console.error('게시글 불러오기 실패:', error);
      }
    };

    fetchBoards();
  }, []);

  const handleSearch = () => {
    const keywordLower = keyword.toLowerCase();
    const filtered = allBoards.filter(
      (item) =>
        item.title.toLowerCase().includes(keywordLower) ||
        item.content.toLowerCase().includes(keywordLower)
    );
    setFilteredBoards(filtered);
  };

  const renderItem = ({ item }) => (
    <BoardCard
      item={item}
      onPress={() => navigation.navigate('게시글 상세', { id: item.id })}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="검색어를 입력하세요"
          value={keyword}
          onChangeText={setKeyword}
        />
        <TouchableOpacity style={styles.button} onPress={handleSearch}>
          <Text style={styles.buttonText}>검색</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.separator} />

      {filteredBoards !== null && (
        <FlatList
          data={filteredBoards}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.noResult}>검색 결과가 없습니다.</Text>}
        />
      )}
    </View>
  );
};

export default BoardSearch;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  input: {
    flex: 1,
    borderColor: '#ddd',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  button: {
    backgroundColor: '#f90',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 8,
  },
  list: {
    paddingBottom: 100,
  },
  noResult: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
  },
});
