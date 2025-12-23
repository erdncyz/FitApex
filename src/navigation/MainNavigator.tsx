import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { MainTabParamList } from '../types';
import { COLORS, FONTS } from '../constants/theme';
import { Text } from 'react-native';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Placeholder screens - will be implemented
const ClientsScreen = () => <Text style={{ color: COLORS.text }}>Clients Screen</Text>;
const ProgramsScreen = () => <Text style={{ color: COLORS.text }}>Programs Screen</Text>;
const ProgressScreen = () => <Text style={{ color: COLORS.text }}>Progress Screen</Text>;
const ProfileScreen = () => <Text style={{ color: COLORS.text }}>Profile Screen</Text>;

export const MainNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: COLORS.surface,
                    borderTopColor: COLORS.border,
                    borderTopWidth: 1,
                    paddingBottom: 8,
                    paddingTop: 8,
                    height: 70,
                },
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textSecondary,
                tabBarLabelStyle: {
                    fontSize: FONTS.xs,
                    fontWeight: '600',
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'Ana Sayfa',
                    tabBarIcon: ({ color }: { color: string }) => <Text style={{ fontSize: 24 }}>🏠</Text>,
                }}
            />
            <Tab.Screen
                name="Clients"
                component={ClientsScreen}
                options={{
                    tabBarLabel: 'Danışanlar',
                    tabBarIcon: ({ color }: { color: string }) => <Text style={{ fontSize: 24 }}>👥</Text>,
                }}
            />
            <Tab.Screen
                name="Programs"
                component={ProgramsScreen}
                options={{
                    tabBarLabel: 'Programlar',
                    tabBarIcon: ({ color }: { color: string }) => <Text style={{ fontSize: 24 }}>📋</Text>,
                }}
            />
            <Tab.Screen
                name="Progress"
                component={ProgressScreen}
                options={{
                    tabBarLabel: 'İlerleme',
                    tabBarIcon: ({ color }: { color: string }) => <Text style={{ fontSize: 24 }}>📊</Text>,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarLabel: 'Profil',
                    tabBarIcon: ({ color }: { color: string }) => <Text style={{ fontSize: 24 }}>👤</Text>,
                }}
            />
        </Tab.Navigator>
    );
};
