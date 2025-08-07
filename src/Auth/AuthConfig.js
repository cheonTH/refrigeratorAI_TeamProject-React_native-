import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const bootstrapAsync = async () => {
            let userToken;
            try {
                userToken = await AsyncStorage.getItem('token');
                if(userToken) {
                    const email = await AsyncStorage.getItem('email');
                    const nickName = await AsyncStorage.getItem('nickName');
                    setUser({ token: userToken, email, nickName });
                    setIsLoggedIn(true);
                }
            } catch (error) {
                console.error("저장된 토큰을 불러오는 데 실패했습니다.", error);
            } finally {
                setIsLoading(false);
            }
        }
        
        bootstrapAsync();
    }, []);

    const login = async (userData) => {
        setUser(userData);
        setIsLoggedIn(true);
        try {
            await AsyncStorage.setItem('token', userData.token);
            await AsyncStorage.setItem('email', userData.email);
            await AsyncStorage.setItem('nickName', userData.nickName || '');
        } catch (error) {
            console.error("로그인 정보를 저장하는데 실패했습니다.", error);
        }
    }

    const logout = async () => {
        setUser(null)
        setIsLoggedIn(false);
        try {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('email');
            await AsyncStorage.removeItem('nickName');
        } catch (error) {
            console.error("로그아웃 처리에 실패했습니다.", error);
        }
    }

    const value = { isLoggedIn, user, isLoading, login, logout, setIsLoggedIn };

    if(isLoading) {
        return null;
    }

    return (
        <AuthContext.Provider value={ value }>
            { children }
        </AuthContext.Provider>
    );
}

const useAuth = () => {
    return useContext(AuthContext);
}

export { AuthProvider, useAuth };