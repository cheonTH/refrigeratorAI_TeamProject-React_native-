import { ScrollView, StyleSheet, Text, View } from "react-native";
import Section from "./Section";
import { FridgeContext } from "../context/FridgeContext";
import { useContext } from "react";

const Refrigerator = ({ onDropItem, onDeleteItem }) => {

    const { items } = useContext(FridgeContext);

    const vegetableItems = items.filter((item) => item.category === 'vegetable');
    const meatItems = items.filter((item) => item.category === 'meat');
    const otherItems = items.filter((item) => item.category === 'other');

    return (
        <View style={styles.container}>
            <Text style={styles.title}>냉장실</Text>
            <ScrollView contentContainerStyle={styles.sectionContainer}>
                <Section 
                    sectionId="vegetable"
                    title="채소"
                    items={vegetableItems}
                    onDropItem={onDropItem}
                    onDeleteItem={onDeleteItem}
                />
                <Section 
                    sectionId="meat"
                    title="육류"
                    items={meatItems}
                    onDropItem={onDropItem}
                    onDeleteItem={onDeleteItem}
                />
                <Section 
                    sectionId="other"
                    title="기타"
                    items={otherItems}
                    onDropItem={onDropItem}
                    onDeleteItem={onDeleteItem}
                />
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#dbeafe',
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
        flex: 3,
    },

    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e40af',
        marginBottom: 16,
        textAlign: 'center',
    },

    sectionContainer: {

    },
});

export default Refrigerator;