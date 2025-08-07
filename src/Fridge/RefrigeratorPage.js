import { useCallback, useContext, useState } from "react";
import { FridgeContext } from "./context/FridgeContext";
import { Modal, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import CustomModal from "./components/CustomModal";
import { fridgeCategories } from "./utils/Constants";
import Refrigerator from "./components/Refrigerator";
import AddItemForm from "./components/AddItemForm";
import Freezer from "./components/Freezer";
import CartModal from "./components/CartModal";
import Fridge from "./components/Fridge";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const RefrigeratorPage = () => {

    const {
        modalMessage, setModalMessage,
        isMoveModalVisible, itemToMove, closeMoveModal, confirmMoveItem,
        isFridgeOpen, toggleFridge, fetchInitialData
    } = useContext(FridgeContext);

    const [isCartVisible, setCartVisible] = useState(false);

    useFocusEffect(useCallback(() => {
        fetchInitialData();
    }, [fetchInitialData]));

    const moveOptions = fridgeCategories
        .filter(cat => cat.value !== 'freezer')
        .map(cat => ({ label: cat.label, value: cat.value }));

    const panGesture = Gesture.Pan()
        .activeOffsetX(10)
        .onEnd((e) => {
            if (e.translationX > 50 && e.velocityX > 400) {
                if (isFridgeOpen) {
                    runOnJS(toggleFridge)();
                }
            }
        });

    const insets = useSafeAreaInsets();

    return (
        <>
            <SafeAreaView style={styles.container}>
                <ScrollView>
                    {isFridgeOpen && (
                        <GestureDetector gesture={panGesture}>
                            <View>
                                <AddItemForm />
                                <Refrigerator />
                                <Freezer />
                            </View>
                        </GestureDetector>
                    )}
                </ScrollView>
                <Fridge isOpen={isFridgeOpen} toggleFridge={toggleFridge} />
                {!isCartVisible && (
                    <TouchableOpacity
                        style={styles.fab}
                        onPress={() => setCartVisible(true)}
                    >
                        <Text style={styles.fabIcon}>🛒</Text>
                    </TouchableOpacity>
                )}
            </SafeAreaView>
            <Modal
                animationType="fade"
                transparent={true}
                visible={isCartVisible}
                onRequestClose={() => setCartVisible(false)}
                statusBarTranslucent={true}
            >
                <TouchableWithoutFeedback onPress={() => setCartVisible(false)}>
                    <View style={[styles.modalContainer, {paddingBottom: insets.bottom || 30,}]}>
                        <TouchableWithoutFeedback>
                            <CartModal />
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
                <TouchableOpacity
                    style={styles.closeFab}
                    onPress={() => setCartVisible(false)}
                >
                    <Text style={styles.closeFabIcon}>×</Text>
                </TouchableOpacity>
            </Modal>
            <CustomModal message={modalMessage} onClose={() => setModalMessage('')} />
            <CustomModal
                isVisible={isMoveModalVisible}
                onClose={closeMoveModal}
                title={`'${itemToMove?.name || ''}'을(를)\n어디로 옮길까요?`}
                options={moveOptions}
                onOptionSelect={confirmMoveItem}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        marginTop: 25,
    },

    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },

    fabIcon: {
        fontSize: 24,
    },

    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: StatusBar.currentHeight || 30,
    },

    openModalButton: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        backgroundColor: '#FF8C00',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 30,
        elevation: 5,
    },

    openModalButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },

    closeFab: {
        position: 'absolute',
        bottom: 100,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#f8f9fa', // 배경과 비슷한 색
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        zIndex: 1,
    },

    closeFabIcon: {
        fontSize: 30,
        color: '#555',
    },

    closeButton: {
        position: 'absolute',
        bottom: 100,
        left: '25%',
        width: '50%',
        paddingVertical: 15,
        backgroundColor: '#ef4444',
        borderRadius: 30,
        alignItems: 'center',
        zIndex: 30,
    },

    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});

export default RefrigeratorPage;