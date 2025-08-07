import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Refrigerator from "./Refrigerator";
import Freezer from "./Freezer";
import React, { useContext } from "react";
import { FridgeContext } from "../context/FridgeContext";
import AddItemForm from "./AddItemForm";

const Fridge = ({ isOpen, toggleFridge }) => {

    const doorAnimation = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.timing(doorAnimation, {
            toValue: isOpen ? 1 : 0,
            duration: 700,
            useNativeDriver: false,
        }).start();
    }, [isOpen]);

    const doorStyle = {
        transform: [
            {
                translateX: doorAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '-100%'],
                }),
            },
        ],
    };

    return (
        <Animated.View style={[styles.fridgeDoor, doorStyle]}>
            <TouchableOpacity onPress={toggleFridge} style={styles.doorHandleContainer}>
                <Text style={styles.doorText}>클릭해서 열어주세요</Text>
                <View style={styles.doorHandle} />
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({

    container: {
        width: '100%',
        maxWidth: 500,
        height: 700,
        backgroundColor: '#fde68a',
        borderRadius: 16,
        overflow: 'hidden',
    },

    fridgeInside: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#eff6ff',
        padding: 20,
    },

    fridgeDoor: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#92400e',
        borderRadius: 16,
        zIndex: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 8,
        borderColor: '#78350f',
    },

    doorHandleContainer: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },

    doorText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },

    doorHandle: {
        position: 'absolute',
        right: 16,
        top: '50%',
        width: 32,
        height: 80,
        backgroundColor: '#b45309',
        borderRadius: 16,
        marginTop: -40,
    },
});

export default Fridge;