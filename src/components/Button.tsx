import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
    GestureResponderEvent,
} from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';

interface ButtonProps {
    title: string;
    onPress: (event: GestureResponderEvent) => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'small' | 'medium' | 'large';
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
    icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    size = 'medium',
    loading = false,
    disabled = false,
    style,
    textStyle,
    icon,
}) => {
    const getButtonStyle = (): ViewStyle => {
        const baseStyle: ViewStyle = {
            ...styles.button,
            ...styles[`button_${size}`],
        };

        switch (variant) {
            case 'primary':
                return { ...baseStyle, backgroundColor: COLORS.primary };
            case 'secondary':
                return { ...baseStyle, backgroundColor: COLORS.secondary };
            case 'outline':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderColor: COLORS.primary,
                };
            case 'ghost':
                return { ...baseStyle, backgroundColor: 'transparent' };
            default:
                return baseStyle;
        }
    };

    const getTextStyle = (): TextStyle => {
        const baseStyle: TextStyle = {
            ...styles.text,
            ...styles[`text_${size}`],
        };

        if (variant === 'outline' || variant === 'ghost') {
            return { ...baseStyle, color: COLORS.primary };
        }

        return baseStyle;
    };

    return (
        <TouchableOpacity
            style={[
                getButtonStyle(),
                disabled && styles.disabled,
                style,
            ]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'outline' ? COLORS.primary : COLORS.text} />
            ) : (
                <>
                    {icon && icon}
                    <Text style={[getTextStyle(), textStyle]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BORDER_RADIUS.md,
        gap: SPACING.sm,
    },
    button_small: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    button_medium: {
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
    },
    button_large: {
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.lg,
    },
    text: {
        fontWeight: '600',
        color: COLORS.text,
    },
    text_small: {
        fontSize: FONTS.sm,
    },
    text_medium: {
        fontSize: FONTS.md,
    },
    text_large: {
        fontSize: FONTS.lg,
    },
    disabled: {
        opacity: 0.5,
    },
});
