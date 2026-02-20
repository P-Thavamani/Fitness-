import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CyberButton from '../components/CyberButton';
import theme from '../constants/theme';

export default function PenaltyScreen({ navigation }) {
    const [timeRemaining, setTimeRemaining] = useState(299); // 4:59

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeRemaining(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;

    const unfinishedTasks = [
        { name: 'Push-ups', progress: '0 / 100' },
        { name: 'Sit-ups', progress: '0 / 100' },
        { name: 'Running', progress: '0 / 10km' },
    ];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Text style={styles.systemBadge}>SYSTEM</Text>
                    <Text style={styles.versionText}>VERSION 2.0</Text>
                </View>
                <Text style={styles.emergencyText}>EMERGENCY PROTOCOL ACTIVE</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Warning Icon */}
                <View style={styles.warningIconContainer}>
                    <Ionicons name="warning" size={80} color={theme.colors.danger} />
                </View>

                {/* Alert Title */}
                <View style={styles.alertSection}>
                    <Text style={styles.systemAlert}>SYSTEM ALERT</Text>
                    <Text style={styles.questMissed}>DAILY QUEST</Text>
                    <Text style={styles.missedText}>MISSED</Text>
                </View>

                {/* Status Cards */}
                <View style={styles.statusCards}>
                    <View style={[styles.statusCard, styles.failedCard]}>
                        <Text style={styles.statusLabel}>STATUS</Text>
                        <Text style={styles.failedText}>FAILED</Text>
                    </View>
                    <View style={[styles.statusCard, styles.penaltyCard]}>
                        <Text style={styles.statusLabel}>PENALTY</Text>
                        <Text style={styles.initiatingText}>INITIATING</Text>
                    </View>
                </View>

                {/* Unfinished Tasks */}
                <View style={styles.tasksSection}>
                    <Text style={styles.tasksTitle}>UNFINISHED TASKS</Text>
                    {unfinishedTasks.map((task, index) => (
                        <View key={index} style={styles.taskItem}>
                            <View style={styles.taskBullet} />
                            <Text style={styles.taskName}>{task.name}</Text>
                            <Text style={styles.taskProgress}>{task.progress}</Text>
                        </View>
                    ))}
                </View>

                {/* Countdown Timer */}
                <View style={styles.timerSection}>
                    <Text style={styles.timerLabel}>TIME REMAINING TO PENALTY ZONE</Text>
                    <View style={styles.timerDisplay}>
                        <Text style={styles.timerText}>
                            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                        </Text>
                    </View>
                </View>

                {/* Enter Penalty Button */}
                <CyberButton
                    title="ENTER PENALTY ZONE →"
                    variant="danger"
                    onPress={() => navigation.navigate('Workout')}
                    style={styles.penaltyButton}
                />

                {/* Warning Footer */}
                <Text style={styles.warningFooter}>
                    WARNING: FAILURE TO COMPLETE PENALTY QUEST WILL RESULT IN ADDITIONAL PENALTIES
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 23, 68, 0.2)',
        borderBottomWidth: 2,
        borderBottomColor: theme.colors.danger,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        paddingTop: 50,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    systemBadge: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.textPrimary,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.normal,
    },
    versionText: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.textSecondary,
        marginLeft: theme.spacing.sm,
    },
    emergencyText: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.danger,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.tight,
    },
    scrollContent: {
        padding: theme.spacing.xl,
    },
    warningIconContainer: {
        alignItems: 'center',
        marginVertical: theme.spacing.xl,
    },
    alertSection: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    systemAlert: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.danger,
        letterSpacing: theme.letterSpacing.normal,
    },
    questMissed: {
        fontSize: theme.fontSizes.xl,
        color: theme.colors.textPrimary,
        fontStyle: 'italic',
        marginTop: theme.spacing.xs,
    },
    missedText: {
        fontSize: theme.fontSizes.massive,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.danger,
        fontStyle: 'italic',
        letterSpacing: theme.letterSpacing.normal,
    },
    statusCards: {
        flexDirection: 'row',
        gap: theme.spacing.md,
        marginBottom: theme.spacing.xl,
    },
    statusCard: {
        flex: 1,
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.md,
        borderWidth: 2,
    },
    failedCard: {
        borderColor: theme.colors.danger,
        backgroundColor: 'rgba(255, 23, 68, 0.1)',
    },
    penaltyCard: {
        borderColor: theme.colors.primary,
        backgroundColor: 'rgba(0, 255, 229, 0.1)',
    },
    statusLabel: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.textSecondary,
        letterSpacing: theme.letterSpacing.normal,
        marginBottom: theme.spacing.xs,
    },
    failedText: {
        fontSize: theme.fontSizes.xxl,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.danger,
    },
    initiatingText: {
        fontSize: theme.fontSizes.lg,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.primary,
    },
    tasksSection: {
        marginBottom: theme.spacing.xl,
    },
    tasksTitle: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.textSecondary,
        letterSpacing: theme.letterSpacing.normal,
        marginBottom: theme.spacing.lg,
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    taskBullet: {
        width: 8,
        height: 8,
        backgroundColor: theme.colors.danger,
        marginRight: theme.spacing.md,
    },
    taskName: {
        flex: 1,
        fontSize: theme.fontSizes.md,
        color: theme.colors.textPrimary,
    },
    taskProgress: {
        fontSize: theme.fontSizes.md,
        color: theme.colors.danger,
        fontWeight: theme.fontWeights.bold,
    },
    timerSection: {
        marginBottom: theme.spacing.xl,
    },
    timerLabel: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginBottom: theme.spacing.md,
        letterSpacing: theme.letterSpacing.tight,
    },
    timerDisplay: {
        backgroundColor: theme.colors.backgroundSecondary,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.xl,
        alignItems: 'center',
    },
    timerText: {
        fontSize: 64,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.textPrimary,
        fontFamily: theme.fonts.mono,
    },
    penaltyButton: {
        marginBottom: theme.spacing.lg,
    },
    warningFooter: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.danger,
        textAlign: 'center',
        letterSpacing: theme.letterSpacing.tight,
        lineHeight: 18,
    },
});
