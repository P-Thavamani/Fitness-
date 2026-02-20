import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../constants/theme';

export default function BottomNavigation({ navigation, activeScreen = 'Home' }) {
    const navItems = [
        { name: 'Profile', icon: 'stats-chart', label: 'STATUS' },
        { name: 'Home', icon: 'list', label: 'QUESTS' },
        { name: 'AICoach', icon: 'chatbubble-ellipses', label: 'AI COACH' },
        { name: 'Stats', icon: 'trending-up', label: 'STATS' },
    ];

    return (
        <View style={styles.bottomNav}>
            {navItems.map((item) => {
                const isActive = activeScreen === item.name;
                return (
                    <TouchableOpacity
                        key={item.name}
                        style={styles.navItem}
                        onPress={() => navigation.navigate(item.name)}
                    >
                        <Ionicons
                            name={item.icon}
                            size={24}
                            color={isActive ? theme.colors.primary : theme.colors.textSecondary}
                        />
                        <Text
                            style={[
                                styles.navLabel,
                                isActive ? styles.navLabelActive : styles.navLabelInactive,
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: theme.colors.backgroundSecondary,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
        paddingVertical: theme.spacing.md,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
    },
    navLabel: {
        fontSize: theme.fontSizes.xs,
        marginTop: theme.spacing.xs,
        letterSpacing: theme.letterSpacing.tight,
    },
    navLabelActive: {
        color: theme.colors.primary,
    },
    navLabelInactive: {
        color: theme.colors.textSecondary,
    },
});
