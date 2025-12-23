import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MainTabParamList } from '../types';
import { COLORS, FONTS } from '../constants/theme';
import { Text, View, SafeAreaView, StyleSheet } from 'react-native';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Placeholder screens - will be implemented
const ClientsScreen = () => (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.emoji}>👥</Text>
            <Text style={styles.title}>Danışanlar</Text>
            <Text style={styles.subtitle}>Yakında eklenecek</Text>
        </View>
    </SafeAreaView>
);

const ProgramsScreen = () => (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.emoji}>📋</Text>
            <Text style={styles.title}>Programlar</Text>
            <Text style={styles.subtitle}>Yakında eklenecek</Text>
        </View>
    </SafeAreaView>
);

const ProgressScreen = () => (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.emoji}>📊</Text>
            <Text style={styles.title}>İlerleme</Text>
            <Text style={styles.subtitle}>Yakında eklenecek</Text>
        </View>
    </SafeAreaView>
);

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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    title: {
        fontSize: FONTS.xxl,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: FONTS.md,
        color: COLORS.textSecondary,
    },
});
