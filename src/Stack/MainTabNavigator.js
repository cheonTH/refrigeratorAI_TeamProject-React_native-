import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
    return (
        <Tab.Navigator>
            <Tab.Screen />
            <Tab.Screen />
        </Tab.Navigator>
    )
}

export default MainTabNavigator;