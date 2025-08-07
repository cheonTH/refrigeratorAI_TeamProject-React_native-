import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';

const BoardCard = ({ item, onPress }) => {
  const thumbnailImage =
    item.category === '질문'
      ? 'https://t3.ftcdn.net/jpg/02/14/40/92/360_F_214409262_ZJh28hhHGY8fkPfY3UpxKKZBjup9kRkA.jpg'
      : item.imageUrls?.length > 0
      ? item.imageUrls[0]
      : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {thumbnailImage && (
        <Image source={{ uri: thumbnailImage }} style={styles.image} />
      )}
      <Text style={styles.category}>{item.category}</Text>
      <Text style={styles.title} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={styles.nickTime}>{item.nickName}</Text>
      <Text style={styles.nickTime}>{item.writingTime}</Text>
      <View style={styles.bottomRow}>
        {item.category !== '질문' && (
          <Text style={styles.tag}>
            🔥 {item.difficulty} | ⏱ {item.cookingTime}분
          </Text>
        )}
        <View style={styles.iconRow}>
          {item.likeCount > 0 && <Text style={styles.tag}>💗 {item.likeCount}</Text>}
          {item.commentCount > 0 && <Text style={styles.tag}>💬 {item.commentCount}</Text>}
          {item.isSaved && <Text style={styles.tag}>⭐</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default BoardCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 16,
    flex: 0.48,
    overflow: 'hidden',
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 120,
  },
  category: {
    fontSize: 12,
    color: '#888',
    marginTop: 6,
    marginLeft: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
    marginLeft: 8,
  },
  nickTime: {
    fontSize: 12,
    color: '#777',
    marginLeft: 8,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 6,
    marginBottom: 10,
  },
  tag: {
    fontSize: 12,
    color: '#444',
  },
  iconRow: {
    flexDirection: 'row',
    columnGap: 6,
  },
});
