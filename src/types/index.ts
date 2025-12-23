// User Types
export interface User {
    id: string;
    email: string;
    name: string;
    role: 'trainer' | 'client';
    createdAt: Date;
    updatedAt: Date;
}

export interface TrainerProfile extends User {
    role: 'trainer';
    clients: string[]; // Client IDs
    specializations?: string[];
    certifications?: string[];
}

export interface ClientProfile extends User {
    role: 'client';
    trainerId?: string;
    measurements?: BodyMeasurements;
}

// Body Measurements
export interface BodyMeasurements {
    id: string;
    userId: string;
    date: Date;
    height: number; // cm
    weight: number; // kg
    neck?: number;
    shoulders?: number;
    chest?: number;
    waist?: number;
    hips?: number;
    biceps?: number;
    forearm?: number;
    thigh?: number;
    calf?: number;
    bodyFat?: number;
    notes?: string;
}

// Workout Program
export interface WorkoutProgram {
    id: string;
    name: string;
    clientId: string;
    trainerId: string;
    startDate: Date;
    endDate?: Date;
    days: WorkoutDay[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface WorkoutDay {
    id: string;
    dayName: string; // e.g., "Pazartesi - Göğüs/Triceps"
    dayOfWeek: number; // 0-6 (Sunday-Saturday)
    exercises: Exercise[];
    order: number;
}

export interface Exercise {
    id: string;
    name: string;
    muscleGroup: MuscleGroup;
    sets: number;
    reps: number | string; // Can be "8-12" or just "10"
    restTime?: number; // seconds
    notes?: string;
    videoUrl?: string;
    imageUrl?: string;
}

export type MuscleGroup =
    | 'Göğüs'
    | 'Sırt'
    | 'Omuz'
    | 'Bacak'
    | 'Biceps'
    | 'Triceps'
    | 'Karın'
    | 'Ön Kol'
    | 'Kalça'
    | 'Kardiyо';

// Workout Log
export interface WorkoutLog {
    id: string;
    userId: string;
    programId: string;
    dayId: string;
    date: Date;
    exercises: ExerciseLog[];
    duration?: number; // minutes
    notes?: string;
    completed: boolean;
}

export interface ExerciseLog {
    exerciseId: string;
    exerciseName: string;
    sets: SetLog[];
    notes?: string;
}

export interface SetLog {
    setNumber: number;
    weight: number; // kg
    reps: number;
    completed: boolean;
}

// Progress Report
export interface ProgressReport {
    id: string;
    userId: string;
    month: number; // 1-12
    year: number;
    startDate: Date;
    endDate: Date;
    totalWorkouts: number;
    totalExercises: number;
    totalVolume: number; // Total weight lifted
    measurementChange?: {
        weight: number;
        bodyFat?: number;
        measurements?: Partial<BodyMeasurements>;
    };
    strengthProgress: {
        [exerciseName: string]: {
            startWeight: number;
            endWeight: number;
            improvement: number;
        };
    };
    generatedAt: Date;
}

// Navigation Types
export type RootStackParamList = {
    Auth: undefined;
    Main: undefined;
};

export type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
    ForgotPassword: undefined;
};

export type MainTabParamList = {
    Home: undefined;
    Clients: undefined;
    Programs: undefined;
    Progress: undefined;
    Profile: { openMeasurementModal?: boolean } | undefined;
};

export type ClientStackParamList = {
    ClientList: undefined;
    ClientDetail: { clientId: string };
    AddClient: undefined;
    ClientMeasurements: { clientId: string };
    AddMeasurement: { clientId: string };
};

export type ProgramStackParamList = {
    ProgramList: undefined;
    ProgramDetail: { programId: string };
    CreateProgram: { clientId?: string };
    WorkoutDay: { programId: string; dayId: string };
    LogWorkout: { programId: string; dayId: string };
    WorkoutHistory: { programId: string };
};
