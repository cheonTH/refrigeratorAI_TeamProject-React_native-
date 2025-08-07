import { useEffect } from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";

const CustomModal = ({ message, onClose, duration = 2500, isVisible, title, options, onOptionSelect }) => {

    useEffect(() => {
        if (message && !options) {
            const timer = setTimeout(() => {
                if (typeof onClose === 'function') onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [message, options, onClose, duration]);

    const modalVisible = isVisible !== undefined ? isVisible : !!message;

    if (!modalVisible) {
        return null;
    }

    return (
        <Modal
            transparent={true}
            animationType="fade"
            visible={modalVisible}
            onRequestClose={onClose}
        >
            <TouchableOpacity style={styles.centeredView} activeOpacity={1} onPress={onClose}>
                <View style={styles.modalView}>
                    {title && <Text style={styles.titleText}>{title}</Text>}
                    {message && <Text style={styles.messageText}>{message}</Text>}

                    {options && (
                        <FlatList
                            data={options}
                            keyExtractor={(item) => item.value}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.optionButton}
                                    onPress={() => onOptionSelect(item.value)}
                                >
                                    <Text style={styles.optionText}>{item.label}</Text>
                                </TouchableOpacity>
                            )}
                            style={{ width: '100%' }}
                        />
                    )}
                </View>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 22
    },

    modalView: {
        margin: 20,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 35,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 15,
        textAlign: "center"
    },

    modalMessage: {
        marginBottom: 20,
        textAlign: "center"
    },

    openButton: {
        backgroundColor: "#F194FF",
        borderRadius: 20,
        padding: 10,
        elevation: 2
    },

    textStyle: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center"
    },

    optionButton: {
        backgroundColor: "#e0f7fa",
        borderRadius: 10,
        padding: 10,
        marginVertical: 5,
        width: 200,
        alignItems: 'center',
    },

    optionText: {
        fontSize: 16,
    }
})

export default CustomModal;