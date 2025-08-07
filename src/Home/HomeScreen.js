import React, { useState, useCallback } from 'react';
import styled from 'styled-components/native';
import { ScrollView, Dimensions } from 'react-native';
import axios from 'axios';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import BoardCard from '../Board/BoardCard';
import backURL from '../api/backEndURL';

const { width: screenWidth } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();
  const [personCount, setPersonCount] = useState('0');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [recipeBoards, setRecipeBoards] = useState([]);
  const [filteredBoards, setFilteredBoards] = useState([]);

  const categories = ['전체', '한식', '중식', '양식', '일식', '디저트'];

  // ✅ 화면 진입 시마다 데이터 fetch
  useFocusEffect(
    useCallback(() => {
      fetchRandomRecipeBoards();
    }, [selectedCategory])
  );

  const fetchRandomRecipeBoards = async () => {
    try {
      const response = await axios.get(`${backURL}/api/board`);

      const allBoards = Array.isArray(response.data)
        ? response.data
        : response.data.data;

      if (!Array.isArray(allBoards)) {
        throw new Error('응답 데이터가 배열이 아닙니다.');
      }

      const foodCategories = ['한식', '중식', '양식', '일식', '디저트'];
      const recipeBoards = allBoards.filter((board) =>
        foodCategories.includes(board.category)
      );

      const shuffled = recipeBoards.sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 20); // 최대 20개까지

      setRecipeBoards(selected);

      // ✅ 선택된 카테고리에 따라 필터링 즉시 반영
      setFilteredBoards(
        selectedCategory === '전체'
          ? selected
          : selected.filter((board) => board.category === selectedCategory)
      );
    } catch (error) {
      console.error('레시피 게시글 불러오기 실패:', error);
    }
  };

  const handleCardPress = (board) => {
    navigation.navigate('게시글 상세', { id: board.id });
  };

  return (
    <Container>
      <ScrollView>
        <Section>
          <Input placeholder="검색" />
          <Row>
            <Label>인분</Label>
            <CountInput
              value={personCount}
              onChangeText={setPersonCount}
              keyboardType="numeric"
            />
          </Row>
          <OrangeButton>
            <OrangeButtonText>레시피 생성</OrangeButtonText>
          </OrangeButton>
        </Section>

        <OrangeButton>
          <OrangeButtonText>내 레시피 보관함</OrangeButtonText>
        </OrangeButton>

        <Section>
          <CategoryRow>
            {categories.map((cat) => (
              <CategoryButton
                key={cat}
                selected={selectedCategory === cat}
                onPress={() => setSelectedCategory(cat)}
              >
                <CategoryText selected={selectedCategory === cat}>
                  {cat}
                </CategoryText>
              </CategoryButton>
            ))}
          </CategoryRow>
        </Section>

        <SliderContainer>
          {filteredBoards.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {filteredBoards.map((item, index) => (
                <CardWrapper key={index}>
                  <BoardCard
                    item={item}
                    onPress={() =>
                      navigation.navigate('게시글 상세', { id: item.id })
                    }
                  />
                </CardWrapper>
              ))}
            </ScrollView>
          ) : (
            <InfoText>해당 카테고리에 게시글이 없습니다...</InfoText>
          )}
        </SliderContainer>
      </ScrollView>
    </Container>
  );
};

export default HomeScreen;

// -------- styled-components --------
const Container = styled.View`
  flex: 1;
  background-color: #fff;
  padding: 16px;
  margin-top: 30px;
`;

const Section = styled.View`
  margin-bottom: 24px;
`;

const Input = styled.TextInput`
  border: 1px solid #ccc;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 12px;
`;

const Row = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 12px;
`;

const Label = styled.Text`
  margin-right: 12px;
  font-size: 16px;
`;

const CountInput = styled.TextInput`
  flex: 1;
  border: 1px solid #ccc;
  padding: 10px;
  border-radius: 8px;
`;

const OrangeButton = styled.TouchableOpacity`
  background-color: orange;
  padding: 14px;
  border-radius: 8px;
  align-items: center;
  margin-bottom: 12px;
`;

const OrangeButtonText = styled.Text`
  color: white;
  font-size: 16px;
  font-weight: bold;
`;

const CategoryRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 10px;
`;

const CategoryButton = styled.TouchableOpacity`
  background-color: ${({ selected }) => (selected ? '#FFA500' : '#eee')};
  padding: 10px 14px;
  border-radius: 20px;
  margin-bottom: 10px;
`;

const CategoryText = styled.Text`
  color: ${({ selected }) => (selected ? '#fff' : '#333')};
  font-size: 14px;
`;

const SliderContainer = styled.View`
  margin-top: 16px;
`;

const CardWrapper = styled.View`
  margin-right: 16px;
  width: ${screenWidth - 80}px;
`;

const InfoText = styled.Text`
  text-align: center;
  font-size: 14px;
  color: #888;
  margin-top: 20px;
`;
