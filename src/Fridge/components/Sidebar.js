import { useState } from "react"
import { getCategoryEmoji } from "../utils/Constants";
import CartItemDisplay from "./CartItemDisplay";
import { Button, FlatList, SafeAreaView, StyleSheet, Text, TextInput, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { FridgeContext } from "../context/FridgeContext";

const categories = [
    { label: '채소', value: 'vegetable' },
    { label: '육류', value: 'meat' },
    { label: '기타', value: 'other' },
    { label: '냉동', value: 'freezer' },
]

const Sidebar = () => {

    const { cartItems, handleAddItem, handleRemoveItemFromCart, setModalMessage } = useContext(FridgeContext);

    const [newItemName, setNewItemName] = useState('');
    const [newItemQuantity, setNewItemQuantity] = useState('1');
    const [newItemCategory, setNewItemCategory] = useState('vegetable');

    const handleAddItemToFridgeDirectly = () => {
        if (newItemName.trim() === '') {
            if (typeof setModalMessage === 'function') {
                setModalMessage("재료 이름을 입력해주세요.");
            }
            return;
        }

        if (typeof onAddItem === 'function') {
            const icon = getCategoryEmoji(newItemCategory);
            onAddItem(newItemName.trim(), parseInt(newItemQuantity) || 1, newItemCategory, icon);
        }

        setNewItemName('');
        setNewItemCategory('');
        setNewItemQuantity('');
    }

    const renderCartItem = ({ item }) => {
        return (
            <CartItemDisplay
                item={item}
                onRemove={handleRemoveItemFromCart}
            />
        )
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>재료 관리</Text>
            <View style={styles.addFormContainer}>
                <Text style={styles.subTitle}>새 재료 추가</Text>
                <TextInput
                    style={styles.input}
                    placeholder="재료 이름"
                    placeholderTextColor="#ccc"
                    value={newItemName}
                    onChangeText={setNewItemName}
                />
                <TextInput
                    style={styles.input}
                    placeholder="수량"
                    placeholderTextColor="#ccc"
                    value={newItemQuantity}
                    onChangeText={setNewItemQuantity}
                    keyboardType="numeric"
                />
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={newItemCategory}
                        onValueChange={(itemValue, itemIndex) =>
                            setNewItemCategory(itemValue)
                        }
                        style={styles.picker}
                        itemStyle={styles.pickerItem}
                        dropdownIconColor={'white'}
                    >
                        {categories.map((category) => (
                            <Picker.Item key={category.value} label={category.label} value={category.value} />
                        ))}
                    </Picker>
                </View>
                <Button
                    title="냉장고에 추가"
                    onPress={handleAddItemToFridgeDirectly}
                    color="#22c55e"
                />
            </View>
            <View style={styles.cartContainer}>
                <Text style={styles.subTitle}>장바구니</Text>
                <FlatList
                    data={cartItems}
                    renderItem={renderCartItem}
                    keyExtractor={(item) => item.id.toString()}
                    ListEmptyComponent={<Text style={styles.emptyText}>장바구니가 비어있습니다.</Text>}
                    initialNumToRender={10}
                    maxToRenderPerBatch={5}
                    windowSize={10}
                    getItemLayout={(data, index) => ({
                        length: 110, offset: 110 * index, index
                    })}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 300,
        backgroundColor: '#FF8C00',
        padding: 16,
        flex: 1,
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        marginBottom: 20,
    },

    addFormContainer: {
        marginBottom: 24,
        padding: 16,
        backgroundColor: '#d17300',
        borderRadius: 8,
    },

    subTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: 'white',
        marginBottom: 12,
    },

    input: {
        width: '100%',
        padding: 10,
        marginBottom: 12,
        borderRadius: 5,
        backgroundColor: '#d38c37',
        borderWidth: 1,
        borderColor: '#bb7622',
        color: 'white',
    },

    cartContainer: {
        flex: 1,
        padding: 16,
        backgroundColor: '#d17300',
        borderRadius: 8,
    },

    emptyText: {
        color: '#f0f0f0',
        textAlign: 'center',
    },

    pickerContainer: {
        backgroundColor: '#d38c37',
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#bb7622',
        marginBottom: 12,
        height: 50,
        justifyContent: 'center',
    },

    picker: {
        color: 'white',
    },

    pickerItem: {
        color: 'black',
    },
});

export default Sidebar;