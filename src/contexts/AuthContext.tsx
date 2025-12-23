import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { User } from '../types';

interface AuthContextType {
    user: User | null;
    firebaseUser: FirebaseUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string, role: 'trainer' | 'client') => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            console.log('Auth state changed:', firebaseUser?.email);
            setFirebaseUser(firebaseUser);

            if (firebaseUser) {
                try {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                    if (userDoc.exists()) {
                        const userData = userDoc.data() as User;
                        console.log('User data from Firestore:', userData);
                        setUser({
                            ...userData,
                            id: firebaseUser.uid,
                        });
                    } else {
                        // Firestore'da kullanıcı verisi yoksa, temel bilgilerle user oluştur
                        console.log('User not found in Firestore, creating basic user');
                        const basicUser: User = {
                            id: firebaseUser.uid,
                            email: firebaseUser.email || '',
                            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                            role: 'client', // Varsayılan rol
                            createdAt: new Date(),
                            updatedAt: new Date(),
                        };
                        setUser(basicUser);
                        // Firestore'a da kaydet
                        await setDoc(doc(db, 'users', firebaseUser.uid), basicUser);
                    }
                } catch (error) {
                    console.error('Error fetching user data:', error);
                    // Hata durumunda bile temel user oluştur
                    const basicUser: User = {
                        id: firebaseUser.uid,
                        email: firebaseUser.email || '',
                        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                        role: 'client',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    };
                    setUser(basicUser);
                }
            } else {
                console.log('No firebase user');
                setUser(null);
            }

            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const login = async (email: string, password: string) => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error: any) {
            throw new Error(error.message);
        }
    };

    const register = async (
        email: string,
        password: string,
        name: string,
        role: 'trainer' | 'client'
    ) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const userId = userCredential.user.uid;

            const newUser: User = {
                id: userId,
                email,
                name,
                role,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            await setDoc(doc(db, 'users', userId), newUser);
            setUser(newUser);
        } catch (error: any) {
            throw new Error(error.message);
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            setUser(null);
            setFirebaseUser(null);
        } catch (error: any) {
            throw new Error(error.message);
        }
    };

    const value: AuthContextType = {
        user,
        firebaseUser,
        loading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
