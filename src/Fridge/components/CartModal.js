import { useContext } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { FridgeContext } from "../context/FridgeContext";
import CartItemDisplay from "./CartItemDisplay";

const CartModal = () => {
    const { cartItems, handleRemoveItemFromCart } = useContext(FridgeContext);

    return (
        <View style={styles.modalContent}>
            <Text style={styles.title}>장바구니</Text>
            <FlatList
                data={cartItems}
                renderItem={({ item }) => <CartItemDisplay item={item} onRemove={handleRemoveItemFromCart} />}
                keyExtractor={(item) => item.id.toString()}
                ListEmptyComponent={<Text style={styles.emptyText}>장바구니가 비어있습니다.</Text>}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    modalContent: {
        width: '90%',
        height: '60%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    emptyText: {
        textAlign: 'center',
        color: 'gray',
        marginTop: 50,
    },
});

export default CartModal;