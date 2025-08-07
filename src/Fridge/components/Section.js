import { StyleSheet, Text, View } from "react-native";
import Item from "./Item";
import React from "react";

const Section = ({ sectionId, title, items }) => {

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.itemContainer}>
                {items.map((item) => (
                    <Item key={item.id} item={item} />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#93c5fd',
        borderRadius: 20,
        padding: 16,
        marginVertical: 8,
        marginHorizontal: 16,
    },

    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
        paddingLeft: 8,
    },
    
    itemContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default React.memo(Section);