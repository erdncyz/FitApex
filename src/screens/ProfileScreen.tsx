import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Alert,
    TextInput,
    Modal,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { doc, updateDoc, collection, addDoc, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { updateProfile, updateEmail, updatePassword } from 'firebase/auth';
import { BodyMeasurements, MainTabParamList } from '../types';

type ProfileScreenRouteProp = RouteProp<MainTabParamList, 'Profile'>;
type ProfileScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Profile'>;

export const ProfileScreen: React.FC = () => {
    const route = useRoute<ProfileScreenRouteProp>();
    const navigation = useNavigation<ProfileScreenNavigationProp>();
    const { user, firebaseUser, logout } = useAuth();
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
    const [isMeasurementModalVisible, setIsMeasurementModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [latestMeasurement, setLatestMeasurement] = useState<BodyMeasurements | null>(null);

    // Edit profile state
    const [editName, setEditName] = useState(user?.name || '');
    const [editEmail, setEditEmail] = useState(user?.email || '');

    // Password change state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Body measurements state
    const [measurements, setMeasurements] = useState({
        height: '',
        weight: '',
        neck: '',
        shoulders: '',
        chest: '',
        waist: '',
        hips: '',
        biceps: '',
        forearm: '',
        thigh: '',
        calf: '',
        bodyFat: '',
        notes: '',
    });

    useEffect(() => {
        loadLatestMeasurement();
    }, [user]);

    // Check if we should open measurement modal from navigation params
    useEffect(() => {
        if (route.params?.openMeasurementModal) {
            setIsMeasurementModalVisible(true);
            // Reset the param to avoid reopening on subsequent renders
            navigation.setParams({ openMeasurementModal: undefined });
        }
    }, [route.params?.openMeasurementModal]);

    const loadLatestMeasurement = async () => {
        if (!user) return;

        try {
            const measurementsQuery = query(
                collection(db, 'measurements'),
                where('userId', '==', user.id),
                orderBy('date', 'desc'),
                limit(1)
            );
            const snapshot = await getDocs(measurementsQuery);

            if (!snapshot.empty) {
                const data = snapshot.docs[0].data() as BodyMeasurements;
                setLatestMeasurement(data);
            }
        } catch (error) {
            console.error('Error loading measurements:', error);
        }
    };

    const handleAddMeasurement = async () => {
        if (!user) return;

        // Validate required fields
        if (!measurements.height || !measurements.weight) {
            Alert.alert('Hata', 'Boy ve kilo alanları zorunludur');
            return;
        }

        setLoading(true);
        try {
            const newMeasurement: Omit<BodyMeasurements, 'id'> = {
                userId: user.id,
                date: new Date(),
                height: parseFloat(measurements.height),
                weight: parseFloat(measurements.weight),
                neck: measurements.neck ? parseFloat(measurements.neck) : undefined,
                shoulders: measurements.shoulders ? parseFloat(measurements.shoulders) : undefined,
                chest: measurements.chest ? parseFloat(measurements.chest) : undefined,
                waist: measurements.waist ? parseFloat(measurements.waist) : undefined,
                hips: measurements.hips ? parseFloat(measurements.hips) : undefined,
                biceps: measurements.biceps ? parseFloat(measurements.biceps) : undefined,
                forearm: measurements.forearm ? parseFloat(measurements.forearm) : undefined,
                thigh: measurements.thigh ? parseFloat(measurements.thigh) : undefined,
                calf: measurements.calf ? parseFloat(measurements.calf) : undefined,
                bodyFat: measurements.bodyFat ? parseFloat(measurements.bodyFat) : undefined,
                notes: measurements.notes || undefined,
            };

            await addDoc(collection(db, 'measurements'), newMeasurement);

            Alert.alert('Başarılı', 'Ölçümleriniz kaydedildi');
            setIsMeasurementModalVisible(false);

            // Reset form
            setMeasurements({
                height: '',
                weight: '',
                neck: '',
                shoulders: '',
                chest: '',
                waist: '',
                hips: '',
                biceps: '',
                forearm: '',
                thigh: '',
                calf: '',
                bodyFat: '',
                notes: '',
            });

            // Reload latest measurement
            await loadLatestMeasurement();
        } catch (error: any) {
            console.error('Error adding measurement:', error);
            Alert.alert('Hata', error.message || 'Ölçüm eklenemedi');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        if (!user || !firebaseUser) return;

        if (!editName.trim()) {
            Alert.alert('Hata', 'İsim boş olamaz');
            return;
        }

        setLoading(true);
        try {
            // Update Firestore
            await updateDoc(doc(db, 'users', user.id), {
                name: editName,
                email: editEmail,
                updatedAt: new Date(),
            });

            // Update Firebase Auth profile
            await updateProfile(firebaseUser, {
                displayName: editName,
            });

            // Update email if changed
            if (editEmail !== user.email) {
                await updateEmail(firebaseUser, editEmail);
            }

            Alert.alert('Başarılı', 'Profil bilgileriniz güncellendi');
            setIsEditModalVisible(false);
        } catch (error: any) {
            console.error('Error updating profile:', error);
            Alert.alert('Hata', error.message || 'Profil güncellenemedi');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!firebaseUser) return;

        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Hata', 'Tüm alanları doldurun');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Hata', 'Yeni şifreler eşleşmiyor');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Hata', 'Şifre en az 6 karakter olmalı');
            return;
        }

        setLoading(true);
        try {
            await updatePassword(firebaseUser, newPassword);
            Alert.alert('Başarılı', 'Şifreniz güncellendi');
            setIsPasswordModalVisible(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error('Error changing password:', error);
            Alert.alert('Hata', error.message || 'Şifre değiştirilemedi');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert(
            'Çıkış Yap',
            'Çıkış yapmak istediğinize emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Çıkış Yap',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                        } catch (error: any) {
                            Alert.alert('Hata', error.message || 'Çıkış yapılamadı');
                        }
                    },
                },
            ]
        );
    };

    const openEditModal = () => {
        setEditName(user?.name || '');
        setEditEmail(user?.email || '');
        setIsEditModalVisible(true);
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarEmoji}>
                            {user?.role === 'trainer' ? '🏋️' : '💪'}
                        </Text>
                    </View>
                    <Text style={styles.userName}>{user?.name}</Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleBadgeText}>
                            {user?.role === 'trainer' ? 'Personal Trainer' : 'Sporcu'}
                        </Text>
                    </View>
                </View>

                {/* Profile Info Card */}
                <Card style={styles.infoCard}>
                    <Text style={styles.cardTitle}>Profil Bilgileri</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>İsim</Text>
                        <Text style={styles.infoValue}>{user?.name}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>E-posta</Text>
                        <Text style={styles.infoValue}>{user?.email}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Rol</Text>
                        <Text style={styles.infoValue}>
                            {user?.role === 'trainer' ? 'Personal Trainer' : 'Sporcu'}
                        </Text>
                    </View>

                    <Button
                        title="Profili Düzenle"
                        onPress={openEditModal}
                        style={styles.editButton}
                    />
                </Card>

                {/* Body Measurements Card */}
                {latestMeasurement && (
                    <Card style={styles.infoCard}>
                        <Text style={styles.cardTitle}>Son Ölçümler</Text>

                        <View style={styles.measurementGrid}>
                            <View style={styles.measurementItem}>
                                <Text style={styles.measurementLabel}>Boy</Text>
                                <Text style={styles.measurementValue}>{latestMeasurement.height} cm</Text>
                            </View>
                            <View style={styles.measurementItem}>
                                <Text style={styles.measurementLabel}>Kilo</Text>
                                <Text style={styles.measurementValue}>{latestMeasurement.weight} kg</Text>
                            </View>
                        </View>

                        {latestMeasurement.bodyFat && (
                            <View style={styles.measurementGrid}>
                                <View style={styles.measurementItem}>
                                    <Text style={styles.measurementLabel}>Yağ Oranı</Text>
                                    <Text style={styles.measurementValue}>{latestMeasurement.bodyFat}%</Text>
                                </View>
                            </View>
                        )}

                        <Button
                            title="Yeni Ölçüm Ekle"
                            onPress={() => setIsMeasurementModalVisible(true)}
                            variant="outline"
                            style={styles.editButton}
                        />
                    </Card>
                )}

                {/* Settings Card */}
                <Card style={styles.settingsCard}>
                    <Text style={styles.cardTitle}>Ayarlar</Text>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => setIsMeasurementModalVisible(true)}
                    >
                        <Text style={styles.settingIcon}>📏</Text>
                        <View style={styles.settingContent}>
                            <Text style={styles.settingTitle}>Ölçüm Ekle</Text>
                            <Text style={styles.settingSubtitle}>Vücut ölçümlerini kaydet</Text>
                        </View>
                        <Text style={styles.settingArrow}>›</Text>
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => setIsPasswordModalVisible(true)}
                    >
                        <Text style={styles.settingIcon}>🔒</Text>
                        <View style={styles.settingContent}>
                            <Text style={styles.settingTitle}>Şifre Değiştir</Text>
                            <Text style={styles.settingSubtitle}>Hesap şifrenizi güncelleyin</Text>
                        </View>
                        <Text style={styles.settingArrow}>›</Text>
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={handleLogout}
                    >
                        <Text style={styles.settingIcon}>🚪</Text>
                        <View style={styles.settingContent}>
                            <Text style={[styles.settingTitle, styles.logoutText]}>Çıkış Yap</Text>
                            <Text style={styles.settingSubtitle}>Hesabınızdan çıkış yapın</Text>
                        </View>
                        <Text style={styles.settingArrow}>›</Text>
                    </TouchableOpacity>
                </Card>

                {/* App Info */}
                <View style={styles.appInfo}>
                    <Text style={styles.appInfoText}>FitApex v1.0.0</Text>
                    <Text style={styles.appInfoText}>© 2025 FitApex</Text>
                </View>
            </ScrollView>

            {/* Edit Profile Modal */}
            <Modal
                visible={isEditModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsEditModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Profili Düzenle</Text>

                        <Input
                            label="İsim"
                            value={editName}
                            onChangeText={setEditName}
                            placeholder="İsminizi girin"
                        />

                        <Input
                            label="E-posta"
                            value={editEmail}
                            onChangeText={setEditEmail}
                            placeholder="E-posta adresinizi girin"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />

                        <View style={styles.modalButtons}>
                            <Button
                                title="İptal"
                                onPress={() => setIsEditModalVisible(false)}
                                variant="outline"
                                style={styles.modalButton}
                            />
                            <Button
                                title="Kaydet"
                                onPress={handleUpdateProfile}
                                loading={loading}
                                style={styles.modalButton}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Change Password Modal */}
            <Modal
                visible={isPasswordModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsPasswordModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Şifre Değiştir</Text>

                        <Input
                            label="Mevcut Şifre"
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            placeholder="Mevcut şifrenizi girin"
                            secureTextEntry
                        />

                        <Input
                            label="Yeni Şifre"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="Yeni şifrenizi girin"
                            secureTextEntry
                        />

                        <Input
                            label="Yeni Şifre (Tekrar)"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="Yeni şifrenizi tekrar girin"
                            secureTextEntry
                        />

                        <View style={styles.modalButtons}>
                            <Button
                                title="İptal"
                                onPress={() => {
                                    setIsPasswordModalVisible(false);
                                    setCurrentPassword('');
                                    setNewPassword('');
                                    setConfirmPassword('');
                                }}
                                variant="outline"
                                style={styles.modalButton}
                            />
                            <Button
                                title="Değiştir"
                                onPress={handleChangePassword}
                                loading={loading}
                                style={styles.modalButton}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Add Measurement Modal */}
            <Modal
                visible={isMeasurementModalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setIsMeasurementModalVisible(false)}
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Ölçüm Ekle</Text>
                        <TouchableOpacity
                            onPress={() => setIsMeasurementModalVisible(false)}
                            style={styles.modalCloseButton}
                        >
                            <Text style={styles.modalCloseText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.modalScrollView}
                        contentContainerStyle={styles.modalScrollContent}
                        showsVerticalScrollIndicator={true}
                    >
                        <Text style={styles.sectionLabel}>Temel Ölçümler *</Text>
                        <View style={styles.inputRow}>
                            <Input
                                label="Boy (cm)"
                                value={measurements.height}
                                onChangeText={(text) => setMeasurements({ ...measurements, height: text })}
                                placeholder="175"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                            <Input
                                label="Kilo (kg)"
                                value={measurements.weight}
                                onChangeText={(text) => setMeasurements({ ...measurements, weight: text })}
                                placeholder="75"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                        </View>

                        <Text style={styles.sectionLabel}>Vücut Ölçüleri (cm)</Text>
                        <View style={styles.inputRow}>
                            <Input
                                label="Boyun"
                                value={measurements.neck}
                                onChangeText={(text) => setMeasurements({ ...measurements, neck: text })}
                                placeholder="38"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                            <Input
                                label="Omuz"
                                value={measurements.shoulders}
                                onChangeText={(text) => setMeasurements({ ...measurements, shoulders: text })}
                                placeholder="110"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                        </View>

                        <View style={styles.inputRow}>
                            <Input
                                label="Göğüs"
                                value={measurements.chest}
                                onChangeText={(text) => setMeasurements({ ...measurements, chest: text })}
                                placeholder="100"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                            <Input
                                label="Bel"
                                value={measurements.waist}
                                onChangeText={(text) => setMeasurements({ ...measurements, waist: text })}
                                placeholder="85"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                        </View>

                        <View style={styles.inputRow}>
                            <Input
                                label="Kalça"
                                value={measurements.hips}
                                onChangeText={(text) => setMeasurements({ ...measurements, hips: text })}
                                placeholder="95"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                            <Input
                                label="Biceps"
                                value={measurements.biceps}
                                onChangeText={(text) => setMeasurements({ ...measurements, biceps: text })}
                                placeholder="35"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                        </View>

                        <View style={styles.inputRow}>
                            <Input
                                label="Ön Kol"
                                value={measurements.forearm}
                                onChangeText={(text) => setMeasurements({ ...measurements, forearm: text })}
                                placeholder="28"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                            <Input
                                label="Uyluk"
                                value={measurements.thigh}
                                onChangeText={(text) => setMeasurements({ ...measurements, thigh: text })}
                                placeholder="55"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                        </View>

                        <View style={styles.inputRow}>
                            <Input
                                label="Baldır"
                                value={measurements.calf}
                                onChangeText={(text) => setMeasurements({ ...measurements, calf: text })}
                                placeholder="38"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                            <Input
                                label="Yağ Oranı (%)"
                                value={measurements.bodyFat}
                                onChangeText={(text) => setMeasurements({ ...measurements, bodyFat: text })}
                                placeholder="15"
                                keyboardType="numeric"
                                style={styles.halfInput}
                            />
                        </View>

                        <Input
                            label="Notlar"
                            value={measurements.notes}
                            onChangeText={(text) => setMeasurements({ ...measurements, notes: text })}
                            placeholder="Ek notlar..."
                            multiline
                            numberOfLines={3}
                        />

                        <View style={styles.modalButtons}>
                            <Button
                                title="İptal"
                                onPress={() => setIsMeasurementModalVisible(false)}
                                variant="outline"
                                style={styles.modalButton}
                            />
                            <Button
                                title="Kaydet"
                                onPress={handleAddMeasurement}
                                loading={loading}
                                style={styles.modalButton}
                            />
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </Modal>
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
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    avatarEmoji: {
        fontSize: 48,
    },
    userName: {
        fontSize: FONTS.xxl,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    userEmail: {
        fontSize: FONTS.md,
        color: COLORS.textSecondary,
        marginBottom: SPACING.md,
    },
    roleBadge: {
        backgroundColor: COLORS.card,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.sm,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    roleBadgeText: {
        fontSize: FONTS.sm,
        fontWeight: '600',
        color: COLORS.primary,
    },
    infoCard: {
        marginBottom: SPACING.lg,
    },
    cardTitle: {
        fontSize: FONTS.lg,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
    },
    infoLabel: {
        fontSize: FONTS.md,
        color: COLORS.textSecondary,
    },
    infoValue: {
        fontSize: FONTS.md,
        fontWeight: '600',
        color: COLORS.text,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: SPACING.sm,
    },
    editButton: {
        marginTop: SPACING.md,
    },
    settingsCard: {
        marginBottom: SPACING.lg,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
    },
    settingIcon: {
        fontSize: 24,
        marginRight: SPACING.md,
    },
    settingContent: {
        flex: 1,
    },
    settingTitle: {
        fontSize: FONTS.md,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SPACING.xs / 2,
    },
    settingSubtitle: {
        fontSize: FONTS.sm,
        color: COLORS.textSecondary,
    },
    settingArrow: {
        fontSize: 24,
        color: COLORS.textSecondary,
    },
    logoutText: {
        color: COLORS.error,
    },
    appInfo: {
        alignItems: 'center',
        marginTop: SPACING.xl,
        marginBottom: SPACING.lg,
    },
    appInfoText: {
        fontSize: FONTS.sm,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xs / 2,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: SPACING.xl,
        width: '100%',
        maxWidth: 500,
    },
    modalTitle: {
        fontSize: FONTS.xl,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: SPACING.lg,
        textAlign: 'center',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginTop: SPACING.lg,
        marginBottom: SPACING.md,
    },
    modalButton: {
        flex: 1,
    },
    measurementGrid: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.sm,
    },
    measurementItem: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 12,
    },
    measurementLabel: {
        fontSize: FONTS.sm,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xs / 2,
    },
    measurementValue: {
        fontSize: FONTS.xl,
        fontWeight: '700',
        color: COLORS.primary,
    },
    modalScrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxl,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    modalCloseButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCloseText: {
        fontSize: 20,
        color: COLORS.text,
        fontWeight: '600',
    },
    modalScrollView: {
        flex: 1,
    },
    sectionLabel: {
        fontSize: FONTS.md,
        fontWeight: '600',
        color: COLORS.text,
        marginTop: SPACING.md,
        marginBottom: SPACING.sm,
    },
    inputRow: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.sm,
    },
    halfInput: {
        flex: 1,
    },
});
