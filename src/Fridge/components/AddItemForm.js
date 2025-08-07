import { Picker } from "@react-native-picker/picker";
import { useContext, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { fridgeCategories, getCategoryEmoji } from "../utils/Constants";
import { FridgeContext } from "../context/FridgeContext";

const AddItemForm = () => {

    const { handleAddItem } = useContext(FridgeContext);
    const [name, setName] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [category, setCategory] = useState('vegetable');
    const [inputHeight, setInputHeight] = useState(0);

    const handlePress = () => {
        if (!name.trim()) return;
        const icon = getCategoryEmoji(category);
        handleAddItem(name.trim(), parseInt(quantity), category, icon);
        setName('');
        setQuantity('1');
        setCategory('vegetable');
    };

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                placeholder="재료 이름 입력하기"
                value={name}
                onChangeText={setName}
            />
            <View style={styles.row}>
                <View style={[styles.pickerContainer, { height: inputHeight }]}>
                    <Picker
                        selectedValue={category}
                        onValueChange={(itemValue) => setCategory(itemValue)}
                    >
                        {fridgeCategories.map(cat => <Picker.Item key={cat.value} label={cat.label} value={cat.value} />)}
                    </Picker>
                </View>
                <TextInput
                    style={[styles.input, styles.quantityInput]}
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="numeric"
                    onLayout={(event) => {
                        const { height } = event.nativeEvent.layout;
                        if (height > 0) {
                            setInputHeight(height);
                        }
                    }}
                />
            </View>
            <TouchableOpacity style={styles.addButton} onPress={handlePress}>
                <Text style={styles.addButtonText}>추가하기</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        margin: 16,
    },

    input: {
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 12,
        fontSize: 16,
        marginBottom: 12,
    },

    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    pickerContainer: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
        marginRight: 8,
        justifyContent: 'center',
    },

    picker: {

    },

    quantityInput: {
        width: 80,
        textAlign: 'center',
        margin: 0,
    },

    addButton: {
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 6,
    },

    addButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#555',
    },
});

export default AddItemForm;