# 💪 FitApex - Personal Trainer & Fitness Tracking App

FitApex, personal trainer'lar ve sporcular için geliştirilmiş kapsamlı bir fitness takip uygulamasıdır. React Native ile geliştirilmiş olup iOS, Android ve Web platformlarında çalışır.

## 🎯 Özellikler

### Personal Trainer'lar İçin
- ✅ Danışan yönetimi
- ✅ Vücut ölçümlerini kaydetme (boy, kilo, vücut ölçüleri)
- ✅ Özel antrenman programları oluşturma
- ✅ Günlük antrenman takibi
- ✅ Set, tekrar ve ağırlık kayıtları
- ✅ Aylık ilerleme raporları
- ✅ Danışan performans analizi

### Sporcular İçin
- ✅ Kişisel antrenman takibi
- ✅ Vücut ölçümlerini kaydetme
- ✅ Antrenman geçmişi
- ✅ İlerleme grafikleri
- ✅ Hedef takibi

## 🛠️ Teknolojiler

- **React Native 0.83.1** - Cross-platform mobil uygulama geliştirme
- **TypeScript** - Tip güvenliği
- **Firebase** - Backend ve veritabanı
  - Authentication - Kullanıcı kimlik doğrulama
  - Firestore - NoSQL veritabanı
  - Storage - Dosya depolama
- **React Navigation** - Navigasyon yönetimi
- **React Native Chart Kit** - Grafik ve raporlama

## 📦 Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn
- React Native geliştirme ortamı ([Kurulum Rehberi](https://reactnative.dev/docs/environment-setup))
- Firebase projesi

### Adımlar

1. **Projeyi klonlayın**
```bash
cd FitApex
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Firebase Yapılandırması**

`src/services/firebase.ts` dosyasındaki Firebase yapılandırmasını kendi Firebase projenizin bilgileriyle güncelleyin:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

4. **iOS için (sadece macOS)**
```bash
cd ios
pod install
cd ..
```

5. **Uygulamayı çalıştırın**

**Android:**
```bash
npm run android
```

**iOS:**
```bash
npm run ios
```

**Web:**
```bash
npm run web
```

## 📱 Uygulama Yapısı

```
FitApex/
├── src/
│   ├── components/       # Yeniden kullanılabilir bileşenler
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   ├── screens/          # Ekranlar
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   └── HomeScreen.tsx
│   ├── navigation/       # Navigasyon yapılandırması
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainNavigator.tsx
│   ├── contexts/         # React Context'ler
│   │   └── AuthContext.tsx
│   ├── services/         # Servisler (Firebase vb.)
│   │   └── firebase.ts
│   ├── types/            # TypeScript tipleri
│   │   └── index.ts
│   ├── constants/        # Sabitler ve tema
│   │   └── theme.ts
│   └── utils/            # Yardımcı fonksiyonlar
├── App.tsx               # Ana uygulama dosyası
└── package.json
```

## 🎨 Tema ve Tasarım

Uygulama modern, karanlık tema ile tasarlanmıştır:
- **Ana Renk:** Turuncu (#FF6B35)
- **İkincil Renk:** Turkuaz (#4ECDC4)
- **Arka Plan:** Koyu siyah (#0F0F0F)
- **Kartlar:** Koyu gri (#252525)

## 🔥 Firebase Firestore Yapısı

### Collections

**users**
```javascript
{
  id: string,
  email: string,
  name: string,
  role: 'trainer' | 'client',
  trainerId?: string,  // client için
  clients?: string[],  // trainer için
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**measurements**
```javascript
{
  id: string,
  userId: string,
  date: timestamp,
  height: number,
  weight: number,
  neck?: number,
  shoulders?: number,
  chest?: number,
  waist?: number,
  hips?: number,
  biceps?: number,
  forearm?: number,
  thigh?: number,
  calf?: number,
  bodyFat?: number,
  notes?: string
}
```

**programs**
```javascript
{
  id: string,
  name: string,
  clientId: string,
  trainerId: string,
  startDate: timestamp,
  endDate?: timestamp,
  isActive: boolean,
  days: [
    {
      id: string,
      dayName: string,
      dayOfWeek: number,
      exercises: [
        {
          id: string,
          name: string,
          muscleGroup: string,
          sets: number,
          reps: number | string,
          restTime?: number,
          notes?: string
        }
      ]
    }
  ]
}
```

**workoutLogs**
```javascript
{
  id: string,
  userId: string,
  programId: string,
  dayId: string,
  date: timestamp,
  completed: boolean,
  duration?: number,
  exercises: [
    {
      exerciseId: string,
      exerciseName: string,
      sets: [
        {
          setNumber: number,
          weight: number,
          reps: number,
          completed: boolean
        }
      ]
    }
  ]
}
```
