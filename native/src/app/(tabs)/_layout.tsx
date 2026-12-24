import React from 'react';
import { Text } from 'react-native';
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#4f46e5',
        tabBarInactiveTintColor: '#667085',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e4e7ec'
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Сегодня',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🏠</Text>
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'План',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🗺️</Text>
        }}
      />
      <Tabs.Screen
        name="reader"
        options={{
          title: 'Чтение',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📄</Text>
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Прогресс',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📊</Text>
        }}
      />
    </Tabs>
  );
}
