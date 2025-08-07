import { StyleSheet, Text, View } from "react-native";
import Section from "./Section";
import { useContext } from "react";
import { FridgeContext } from "../context/FridgeContext";

const Freezer = ({ onDropItem, onDeleteItem }) => {

    const { items } = useContext(FridgeContext);

    const freezerItems = items.filter((item) => item.category === 'freezer');

    return(
        <View style={styles.container}>
            <Text style={styles.title}>냉동실</Text>
                <Section 
                    sectionId="freezer"
                    title="냉동식품"
                    items={freezerItems}
                    onDropItem={onDropItem}
                    onDeleteItem={onDeleteItem}
                /> 
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#c7d2fe',
        padding: 16,
        borderRadius: 8,
        flex: 1,
    },

    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#3730a3',
        marginBottom: 16,
        textAlign: 'center',
    },
});

export default Freezer;