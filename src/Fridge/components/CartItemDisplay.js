import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getCategoryEmoji, titleForDisplay } from "../utils/Constants";
import { useContext } from "react";
import { FridgeContext } from "../context/FridgeContext";

const CartItemDisplay = ({ item, onRemove }) => {

    const { handleDropItem } = useContext(FridgeContext);

    // const isPressed = useSharedValue(false);
    // const offsetX = useSharedValue(0);
    // const offsetY = useSharedValue(0);

    // const pan = Gesture.Pan()
    //     .onBegin(() => {
    //         isPressed.value = true;
    //     })
    //     .onUpdate((e) => {
    //         offsetX.value = e.translationX;
    //         offsetY.value = e.translationY;
    //     })
    //     .onEnd((e) => {
    //         offsetX.value = withSpring(0);
    //         offsetY.value = withSpring(0);
    //         isPressed.value = false;

    //         runOnJS(handleItemDragEnd)({ x: e.absoluteX, y: e.absoluteY },
    //             { ...item, sourceType: 'cart' });
    //     })
    //     .onFinalize(() => {

    //     });

    // const animatedStyle = useAnimatedStyle(() => ({
    //     transform: [
    //         { translateX: offsetX.value },
    //         { translateY: offsetY.value },
    //         { scale: withSpring(isPressed.value ? 1.1 : 1) },     // 드래그 시 살짝 커지게 함
    //     ],
    //     zIndex: isPressed.value ? 100 : 0,    // 드래그 시 다른 아이템이 위에 보이게
    // }));

    // const handleDeleteClick = () => {
    //     if (typeof onRemove === 'function') {
    //         onRemove(item.id);
    //     }
    // }

    const handleLongPress = () => {
        Alert.alert(
            `${item.name}을 어디로 옮길까요?`,
            "이동할 곳을 골라주세요",
            [
            {
                text: `원래 카테고리 ${titleForDisplay(item.category)}`,
                onPress: () => handleDropItem(item.id, item.category, 'cart'),
            },
            {
                text: '냉동실',
                onPress: () => handleDropItem(item.id, 'freezer', 'cart'),
            },
            {
                text: '취소',
                style: 'cancel'
            }
            ]
        )
    }

    const formattedDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString('ko-KR') : '날짜 정보 없음';

    return (
        <TouchableOpacity onLongPress={handleLongPress} style={styles.container}>
            <View style={styles.infoContainer}>
                <Text style={styles.nameText}>{getCategoryEmoji(item.category)} {item.name}</Text>
                <Text style={styles.quantityText}>수량: {item.quantity}</Text>
            </View>
            <View style={styles.detailsContainer}>
                <Text style={styles.detailText}>카테고리: {titleForDisplay(item.category)}</Text>
                <Text style={styles.detailText}>담은 날짜: {formattedDate}</Text>
            </View>
            <View style={styles.buttonContainer}>
                <TouchableOpacity onPress={() => onRemove(item.id)} style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>삭제</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#d38c37',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
    },

    infoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },

    nameText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
    },

    quantityText: {
        fontSize: 12,
        color: '#f0f0f0',
    },

    detailsContainer: {
        marginBottom: 8,
    },

    detailText: {
        fontSize: 12,
        color: '#e0e0e0',
    },

    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },

    deleteButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#ef4444',
        borderRadius: 5,
    },

    deleteButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
})

export default CartItemDisplay;