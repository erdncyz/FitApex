import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { AuthStackParamList } from '../types';

type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

interface Props {
    navigation: RegisterScreenNavigationProp;
}

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<'trainer' | 'client'>('client');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const validateForm = () => {
        let valid = true;
        const newErrors = { name: '', email: '', password: '', confirmPassword: '' };

        if (!name) {
            newErrors.name = 'İsim gerekli';
            valid = false;
        }

        if (!email) {
            newErrors.email = 'E-posta adresi gerekli';
            valid = false;
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Geçerli bir e-posta adresi girin';
            valid = false;
        }

        if (!password) {
            newErrors.password = 'Şifre gerekli';
            valid = false;
        } else if (password.length < 6) {
            newErrors.password = 'Şifre en az 6 karakter olmalı';
            valid = false;
        }

        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Şifreler eşleşmiyor';
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            await register(email, password, name, role);
        } catch (error: any) {
            Alert.alert('Hata', error.message || 'Kayıt oluşturulamadı');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <Text style={styles.title}>Hesap Oluştur</Text>
                        <Text style={styles.subtitle}>FitApex'e katılın</Text>
                    </View>

                    <View style={styles.roleSelector}>
                        <TouchableOpacity
                            style={[styles.roleButton, role === 'client' && styles.roleButtonActive]}
                            onPress={() => setRole('client')}
                        >
                            <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>
                                Sporcu
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.roleButton, role === 'trainer' && styles.roleButtonActive]}
                            onPress={() => setRole('trainer')}
                        >
                            <Text style={[styles.roleText, role === 'trainer' && styles.roleTextActive]}>
                                Personal Trainer
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="İsim Soyisim"
                            placeholder="Adınız Soyadınız"
                            value={name}
                            onChangeText={setName}
                            error={errors.name}
                        />

                        <Input
                            label="E-posta"
                            placeholder="ornek@email.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={errors.email}
                        />

                        <Input
                            label="Şifre"
                            placeholder="••••••••"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            error={errors.password}
                        />

                        <Input
                            label="Şifre Tekrar"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            error={errors.confirmPassword}
                        />

                        <Button
                            title="Kayıt Ol"
                            onPress={handleRegister}
                            loading={loading}
                            style={styles.registerButton}
                        />

                        <Button
                            title="Zaten hesabım var"
                            onPress={() => navigation.goBack()}
                            variant="ghost"
                            style={styles.loginButton}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: SPACING.lg,
        paddingTop: SPACING.xxl,
    },
    header: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    title: {
        fontSize: FONTS.xxxl,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    subtitle: {
        fontSize: FONTS.md,
        color: COLORS.textSecondary,
    },
    roleSelector: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.xl,
    },
    roleButton: {
        flex: 1,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.lg,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 2,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    roleButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primary,
    },
    roleText: {
        fontSize: FONTS.md,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    roleTextActive: {
        color: COLORS.text,
    },
    form: {
        width: '100%',
    },
    registerButton: {
        marginTop: SPACING.md,
    },
    loginButton: {
        marginTop: SPACING.sm,
    },
});
