import { StyleSheet, Text, View } from "react-native";
import { titleForDisplay } from "../utils/Constants";

const ItemDetail = ({ item }) => {
    if(!item) {
        return null;
    }

    const formattedDate = item.createdTime ? new Date(item.createdTime).toLocaleDateString('ko-KR') : '날짜 정보 없음';

    return (
        <View style={styles.container}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.text}>수량: {item.quantity}</Text>
            <Text style={styles.text}>카테고리: {titleForDisplay(item.category)}</Text>
            <Text style={styles.text}>등록일: {formattedDate}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        backgroundColor: '#333',
        padding: 10,
        borderRadius: 8,
    },

    name: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },

    text: {
        color: 'white',
        fontSize: 12,
    }
})

export default ItemDetail;