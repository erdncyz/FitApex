import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../services/firebase';
import { MainTabParamList } from '../types';

type HomeScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Home'>;

export const HomeScreen: React.FC = () => {
    const { user } = useAuth();
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const [stats, setStats] = useState({
        totalClients: 0,
        activePrograms: 0,
        todayWorkouts: 0,
        weeklyProgress: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, [user]);

    const loadStats = async () => {
        if (!user) return;

        try {
            if (user.role === 'trainer') {
                // Trainer istatistikleri
                const clientsQuery = query(
                    collection(db, 'users'),
                    where('role', '==', 'client'),
                    where('trainerId', '==', user.id)
                );
                const clientsSnapshot = await getDocs(clientsQuery);

                const programsQuery = query(
                    collection(db, 'programs'),
                    where('trainerId', '==', user.id),
                    where('isActive', '==', true)
                );
                const programsSnapshot = await getDocs(programsQuery);

                setStats({
                    totalClients: clientsSnapshot.size,
                    activePrograms: programsSnapshot.size,
                    todayWorkouts: 0, // TODO: Bugünkü antrenmanları hesapla
                    weeklyProgress: 85, // TODO: Haftalık ilerlemeyi hesapla
                });
            } else {
                // Client istatistikleri
                const programsQuery = query(
                    collection(db, 'programs'),
                    where('clientId', '==', user.id),
                    where('isActive', '==', true)
                );
                const programsSnapshot = await getDocs(programsQuery);

                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const logsQuery = query(
                    collection(db, 'workoutLogs'),
                    where('userId', '==', user.id),
                    where('date', '>=', today)
                );
                const logsSnapshot = await getDocs(logsQuery);

                setStats({
                    totalClients: 0,
                    activePrograms: programsSnapshot.size,
                    todayWorkouts: logsSnapshot.size,
                    weeklyProgress: 75, // TODO: Haftalık ilerlemeyi hesapla
                });
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Günaydın';
        if (hour < 18) return 'İyi günler';
        return 'İyi akşamlar';
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>{getGreeting()},</Text>
                        <Text style={styles.userName}>{user?.name}</Text>
                    </View>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                            {user?.role === 'trainer' ? '🏋️ PT' : '💪 Sporcu'}
                        </Text>
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    {user?.role === 'trainer' ? (
                        <>
                            <Card style={styles.statCard}>
                                <Text style={styles.statValue}>{stats.totalClients}</Text>
                                <Text style={styles.statLabel}>Toplam Danışan</Text>
                            </Card>
                            <Card style={styles.statCard}>
                                <Text style={styles.statValue}>{stats.activePrograms}</Text>
                                <Text style={styles.statLabel}>Aktif Program</Text>
                            </Card>
                        </>
                    ) : (
                        <>
                            <Card style={styles.statCard}>
                                <Text style={styles.statValue}>{stats.todayWorkouts}</Text>
                                <Text style={styles.statLabel}>Bugünkü Antrenman</Text>
                            </Card>
                            <Card style={styles.statCard}>
                                <Text style={styles.statValue}>{stats.activePrograms}</Text>
                                <Text style={styles.statLabel}>Aktif Program</Text>
                            </Card>
                        </>
                    )}
                </View>

                <Card style={styles.progressCard}>
                    <Text style={styles.progressTitle}>Haftalık İlerleme</Text>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${stats.weeklyProgress}%` }]} />
                    </View>
                    <Text style={styles.progressText}>{stats.weeklyProgress}% Tamamlandı</Text>
                </Card>

                <View style={styles.quickActions}>
                    <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>

                    {user?.role === 'trainer' ? (
                        <>
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('Clients')}
                            >
                                <Text style={styles.actionIcon}>👥</Text>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Danışanlarım</Text>
                                    <Text style={styles.actionSubtitle}>Danışan listesini görüntüle</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('Programs')}
                            >
                                <Text style={styles.actionIcon}>📋</Text>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Program Oluştur</Text>
                                    <Text style={styles.actionSubtitle}>Yeni antrenman programı hazırla</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('Progress')}
                            >
                                <Text style={styles.actionIcon}>📊</Text>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Raporlar</Text>
                                    <Text style={styles.actionSubtitle}>İlerleme raporlarını incele</Text>
                                </View>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('Programs')}
                            >
                                <Text style={styles.actionIcon}>🏋️</Text>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Antrenman Başlat</Text>
                                    <Text style={styles.actionSubtitle}>Bugünkü programını başlat</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('Profile', { openMeasurementModal: true })}
                            >
                                <Text style={styles.actionIcon}>📏</Text>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Ölçüm Ekle</Text>
                                    <Text style={styles.actionSubtitle}>Vücut ölçümlerini kaydet</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('Progress')}
                            >
                                <Text style={styles.actionIcon}>📈</Text>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>İlerleme</Text>
                                    <Text style={styles.actionSubtitle}>Gelişimini takip et</Text>
                                </View>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        padding: SPACING.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    greeting: {
        fontSize: FONTS.md,
        color: COLORS.textSecondary,
    },
    userName: {
        fontSize: FONTS.xxl,
        fontWeight: '800',
        color: COLORS.text,
    },
    badge: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: 20,
    },
    badgeText: {
        fontSize: FONTS.sm,
        fontWeight: '600',
        color: COLORS.text,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.lg,
    },
    statCard: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: FONTS.xxxl,
        fontWeight: '800',
        color: COLORS.primary,
        marginBottom: SPACING.xs,
    },
    statLabel: {
        fontSize: FONTS.sm,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    progressCard: {
        marginBottom: SPACING.lg,
    },
    progressTitle: {
        fontSize: FONTS.lg,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    progressBar: {
        height: 12,
        backgroundColor: COLORS.surface,
        borderRadius: 6,
        overflow: 'hidden',
        marginBottom: SPACING.sm,
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },
    progressText: {
        fontSize: FONTS.sm,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    quickActions: {
        marginTop: SPACING.md,
    },
    sectionTitle: {
        fontSize: FONTS.xl,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.card,
        padding: SPACING.lg,
        borderRadius: 16,
        marginBottom: SPACING.md,
    },
    actionIcon: {
        fontSize: 32,
        marginRight: SPACING.md,
    },
    actionContent: {
        flex: 1,
    },
    actionTitle: {
        fontSize: FONTS.md,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SPACING.xs / 2,
    },
    actionSubtitle: {
        fontSize: FONTS.sm,
        color: COLORS.textSecondary,
    },
});
