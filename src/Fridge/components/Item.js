import { Alert, StyleSheet, Text, TouchableOpacity } from "react-native"
import { getCategoryEmoji } from "../utils/Constants";
import React, { useContext } from "react";
import { FridgeContext } from "../context/FridgeContext";

const Item = ({ item }) => {

    const { handleDropItem, handleRemoveItemFromFridge, openMoveModal } = useContext(FridgeContext);

    const handleLongPress = () => {
        if (item.category === 'freezer') {
            openMoveModal(item);
            return;
        }

        Alert.alert(
            `'${item.name}'`, "작업을 선택해주세요.",
            [
                { text: '장바구니로 이동', onPress: () => handleDropItem(item.id, 'cart', 'fridge') },
                { text: '삭제', onPress: () => handleRemoveItemFromFridge(item.id), style: 'destructive' },
                { text: '취소', style: 'cancel' },
            ]
        );
    };

    return (
        <TouchableOpacity onLongPress={handleLongPress} style={styles.container}>
            <TouchableOpacity 
                style={styles.deleteButton} 
                onPress={() => handleRemoveItemFromFridge(item.id)}
            >
                <Text style={styles.deleteButtonText}>&times;</Text>
            </TouchableOpacity>
            <Text style={styles.emoji}>{item.icon || getCategoryEmoji(item.category)}</Text>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 80,
        height: 80,
        backgroundColor: 'white',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 4,
        margin: 8,
    },

    emoji: {
        fontSize: 32,
        marginBottom: 4,
    },

    name: {
        fontSize: 12,
        textAlign: 'center',
        fontWeight: '500',
    },

    deleteButton: {
        position: 'absolute',
        top: -10,
        right: -10,
        zIndex: 1,
        width: 28,
        height: 28,
        backgroundColor: '#ef4444',
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },

    deleteButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
        textAlign: 'center',
        lineHeight: 22,
    },
});

export default React.memo(Item);