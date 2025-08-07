import { createContext, useCallback, useEffect, useState } from "react";
import apiClient from "../../api/client";
import { useAuth } from "../../Auth/AuthConfig";
import { getCategoryEmoji, titleForDisplay } from "../utils/Constants";
import { Alert } from "react-native";

const FridgeContext = createContext(null);

const FridgeProvider = ({ children }) => {
    
    const { isLoggedIn, logout } = useAuth();
    const [isFridgeOpen, setIsFridgeOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [modalMessage, setModalMessage] = useState('');
    const [isMoveModalVisible, setIsMoveModalVisible] = useState(false);
    const [itemToMove, setItemToMove] = useState(null);

    const fetchInitialData = useCallback(async () => {
        if(isLoggedIn) {
            setIsLoading(true);
            try {
                const response = await apiClient.get('/workspace');
                setItems(response.data.ingredients || []);
                setCartItems(response.data.cartItems || []);
            } catch (error) {
                console.error("냉장고 데이터 로드 실패: ", error);
                if(error.response && (error.response.status === 401 || error.response.status === 403)) {
                    console.log("인증 실패 또는 권한 없음. 자동 로그아웃합니다.");
                    logout();
                } else {
                    setItems([]);
                    setCartItems([]);
                }
            } finally {
                setIsLoading(false);
            }
        } else {
            setItems([]);
            setCartItems([]);
            setIsLoading(false);
        }
    }, [isLoggedIn, logout]);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);

    const toggleFridge = () => setIsFridgeOpen(!isFridgeOpen);

    const handleAddItem = async (name, quantity, category, icon) => {
        const newItemData = { name, quantity: Number(quantity), category, icon };
        const tempItem = { ...newItemData, id: `temp-${Date.now()}` };
        setItems((prev) => [...prev, tempItem]);
        if (isLoggedIn) {
            try {
                const response = await apiClient.post('/ingredients', newItemData);
                setItems((prev) => prev.map(item => item.id === tempItem.id ? response.data : item));
            } catch (error) {
                console.error("재료 추가 API 실패. 로컬 변경을 유지합니다.", error);
            }
        }
    };

    const handleRemoveItemFromFridge = async (itemId) => {
        setItems((prev) => prev.filter(item => item.id !== itemId));
        if (isLoggedIn && !(String(itemId).startsWith('temp-'))) {
            try {
                await apiClient.delete(`/ingredients/${itemId}`);
            } catch (error) {
                console.error("재료 삭제 API 실패. 로컬 변경을 유지합니다.", error);
            }
        }
    };
    
    const handleRemoveItemFromCart = async (cartItemId) => {
        setCartItems((prev) => prev.filter(item => item.id !== cartItemId));
        if (isLoggedIn && !(String(cartItemId).startsWith('temp-'))) {
            try {
                await apiClient.delete(`/cart/${cartItemId}`);
            } catch (error) {
                console.error("장바구니 재료 삭제 API 실패. 로컬 변경을 유지합니다.", error);
            }
        }
    };

    const openMoveModal = (item) => {
        setItemToMove(item);
        setIsMoveModalVisible(true);
    };

    const closeMoveModal = () => {
        setIsMoveModalVisible(false);
        setItemToMove(null);
    };

    const confirmMoveItem = (newCategory) => {
        if (itemToMove) {
            handleDropItem(itemToMove.id, newCategory, 'fridge');
        }
        closeMoveModal();
    };

    const handleDropItem = async (draggedItemId, newCategory, sourceType) => {
        if (sourceType === 'cart') {
            const itemToMove = cartItems.find(item => item.id === draggedItemId);
            if (!itemToMove) return;
            const newIngredient = { ...itemToMove, category: newCategory, icon: getCategoryEmoji(newCategory), id: `temp-fridge-${Date.now()}` };
            setCartItems((prev) => prev.filter(item => item.id !== draggedItemId));
            setItems((prev) => [...prev, newIngredient]);

            if (isLoggedIn && !(String(draggedItemId).startsWith('temp-'))) {
                try {
                    const response = await apiClient.post(`/cart/${draggedItemId}/move-to-fridge`, { category: newCategory });
                    setItems((prev) => prev.map(item => item.id === newIngredient.id ? response.data : item));
                } catch(error) { console.error("API 실패", error); }
            }
        } else if (sourceType === 'fridge' && newCategory === 'cart') {
            const itemToMove = items.find(item => item.id === draggedItemId);
            if (!itemToMove) return;
            if (!isLoggedIn) return Alert.alert("로그인 필요!", "로그인이 필요합니다.")
            const newCartItem = { ...itemToMove, id: `temp-cart-${Date.now()}` };
            setItems((prev) => prev.filter(item => item.id !== draggedItemId));
            setCartItems((prev) => [...prev, newCartItem]);
            setModalMessage(`'${itemToMove.name}'이(가) 장바구니로 이동되었습니다.`);

            if (isLoggedIn && !(String(draggedItemId).startsWith('temp-'))) {
                try {
                    const response = await apiClient.post(`/ingredients/${draggedItemId}/move-to-cart`);
                    setCartItems((prev) => prev.map(item => item.id === newCartItem.id ? response.data : item));
                } catch(error) { console.error("API 실패", error); }
            }
        } else if (sourceType === 'fridge') {
            const originalItems = [...items];
            const itemToMove = originalItems.find(item => item.id === draggedItemId);
            if (!itemToMove) return;
            setItems((prev) => prev.map(item => item.id === draggedItemId ? { ...item, category: newCategory, icon: getCategoryEmoji(newCategory) } : item));

            if (isLoggedIn && !(String(draggedItemId).startsWith('temp-'))) {
                try {
                    await apiClient.patch(`/ingredients/${draggedItemId}/category`, { category: newCategory });
                    setModalMessage(`'${itemToMove.name}'이(가) '${titleForDisplay(newCategory)}' 칸으로 이동되었습니다.`);
                } catch(error) {
                    const errorMessage = error.response?.data?.message || `'${titleForDisplay(newCategory)}'(으)로 이동할 수 없습니다.`;
                    setModalMessage(errorMessage);
                    setItems(originalItems); 
                }
            }
        }
    };

    const contextValue = {
        isFridgeOpen, items, cartItems, isLoading, modalMessage, setModalMessage,
        toggleFridge, handleAddItem, handleRemoveItemFromFridge, handleRemoveItemFromCart, handleDropItem,
        isMoveModalVisible, itemToMove, openMoveModal, closeMoveModal, confirmMoveItem, fetchInitialData
    };

    return (
        <FridgeContext.Provider value={ contextValue }>
            { children }
        </FridgeContext.Provider>
    );
}

export { FridgeContext, FridgeProvider }