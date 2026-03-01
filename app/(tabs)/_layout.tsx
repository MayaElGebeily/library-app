import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import React from 'react';
import { Image } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        headerShown: false,
        tabBarActiveTintColor: "#A28D4F",
        tabBarInactiveTintColor: "white",
        tabBarButton: HapticTab,
        tabBarItemStyle: {
           alignItems: "center",
           justifyContent: "center", 
    },
    tabBarIconStyle: {
      marginTop: 0,              // removes extra padding
    },

        tabBarStyle: {
          position: "absolute",
          bottom: -20,
          left: 20,
          right: 20,
          height: 119,
          width: 393,
          alignSelf: "center",
          backgroundColor: "#33415C",
          borderRadius: 53,        
          paddingBottom: 10,
          paddingTop: 10,
          elevation: 5,               // Android shadow
          shadowColor: "#000",        // iOS shadow
          shadowOpacity: 0.1,
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("@/assets/images/home-active.png")   
                  : require("@/assets/images/home-inactive.png") 
              }
              style={{ width: 70, height: 45, resizeMode: "cover", borderTopLeftRadius: 20, marginBottom: -20 }}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="library"
        options={{
        title: "Library",
        tabBarIcon: ({ color }) => (
      <IconSymbol
        size={34}
        name="books.vertical.fill"
        color={color}
        style={{ marginBottom: -20 }}
      />
    ),
  }}
/>

      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ color }) => 
          <IconSymbol 
          size={34} 
          name="bookmark"
           color={color} 
           style={{ marginBottom: -20 }}
           />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => 
          <IconSymbol 
          size={34} 
          name="person" 
          color={color} 
          style={{ marginBottom: -20 }}
          />,
        }}
      />
    </Tabs>
  );
}
