import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import CyberCard from '../components/CyberCard';
import CyberButton from '../components/CyberButton';
import ProgressBar from '../components/ProgressBar';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';

export default function QuestDetailScreen({ route, navigation }) {
    const { quest } = route.params;

    const exerciseInstructions = {
        'PUSH-UPS': [
            'Start in a plank position with hands shoulder-width apart',
            'Keep your body in a straight line from head to heels',
            'Lower your body until chest nearly touches the floor',
            'Push back up to starting position',
            'Repeat for required reps'
        ],
        'SIT-UPS': [
            'Lie on your back with knees bent and feet flat',
            'Place hands behind your head or crossed on chest',
            'Engage core and lift upper body toward knees',
            'Lower back down with control',
            'Repeat for required reps'
        ],
        'SQUATS': [
            'Stand with feet shoulder-width apart',
            'Keep chest up and core engaged',
            'Lower hips back and down as if sitting in a chair',
            'Go down until thighs are parallel to floor',
            'Push through heels to return to standing'
        ],
        'PLANK': [
            'Start in forearm plank position',
            'Keep elbows under shoulders',
            'Maintain straight line from head to heels',
            'Engage core and hold position',
            'Breathe steadily throughout'
        ],
    };

    const instructions = exerciseInstructions[quest.name] || [
        'Perform the exercise with proper form',
        'Maintain steady breathing',
        'Take breaks if needed',
        'Track your progress'
    ];

    const progress = quest.current / quest.target;
    const isCompleted = quest.completed;

    return (
        <View style={styles.container}>
            <CornerBrackets size={30} thickness={2} />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Back Button */}
                <CyberButton
                    title="← BACK TO QUESTS"
                    variant="outline"
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                />

                {/* Quest Header */}
                <View style={styles.header}>
                    <View style={styles.questBadge}>
                        <Text style={styles.badgeText}>DAILY QUEST</Text>
                    </View>
                    <Text style={styles.questTitle}>{quest.name}</Text>
                    {isCompleted && (
                        <View style={styles.completedBadge}>
                            <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
                            <Text style={styles.completedText}>COMPLETED</Text>
                        </View>
                    )}
                </View>

                {/* Exercise Icon */}
                <View style={styles.iconContainer}>
                    <View style={styles.iconCircle}>
                        <MaterialCommunityIcons
                            name={quest.icon}
                            size={80}
                            color={isCompleted ? theme.colors.success : theme.colors.primary}
                        />
                    </View>
                </View>

                {/* Progress Section */}
                <CyberCard variant="bordered" style={styles.progressCard}>
                    <Text style={styles.sectionTitle}>PROGRESS STATUS</Text>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>CURRENT</Text>
                            <Text style={styles.statValue}>{quest.current}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>TARGET</Text>
                            <Text style={styles.statValue}>{quest.target}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>REMAINING</Text>
                            <Text style={styles.statValue}>{quest.target - quest.current}</Text>
                        </View>
                    </View>
                    <ProgressBar
                        progress={progress}
                        height={12}
                        showPercentage={true}
                        style={styles.progressBar}
                    />
                </CyberCard>

                {/* Reward Section */}
                <CyberCard variant="bordered" style={styles.rewardCard}>
                    <Text style={styles.sectionTitle}>QUEST REWARD</Text>
                    <View style={styles.rewardRow}>
                        <Ionicons name="star" size={32} color={theme.colors.warning} />
                        <Text style={styles.rewardXp}>+{quest.xp} XP</Text>
                    </View>
                    <Text style={styles.rewardDescription}>
                        Complete this quest to earn experience points and level up your character
                    </Text>
                </CyberCard>

                {/* Instructions */}
                <CyberCard variant="bordered" style={styles.instructionsCard}>
                    <Text style={styles.sectionTitle}>HOW TO PERFORM</Text>
                    {instructions.map((instruction, index) => (
                        <View key={index} style={styles.instructionItem}>
                            <View style={styles.instructionNumber}>
                                <Text style={styles.instructionNumberText}>{index + 1}</Text>
                            </View>
                            <Text style={styles.instructionText}>{instruction}</Text>
                        </View>
                    ))}
                </CyberCard>

                {/* Tips */}
                <View style={styles.tipsSection}>
                    <Ionicons name="information-circle" size={20} color={theme.colors.primary} />
                    <Text style={styles.tipsText}>
                        Maintain proper form to maximize benefits and prevent injury
                    </Text>
                </View>

                {/* Action Button */}
                {!isCompleted ? (
                    <CyberButton
                        title="START QUEST →"
                        variant="filled"
                        onPress={() => navigation.navigate('Workout', { quest })}
                        style={styles.startButton}
                    />
                ) : (
                    <CyberButton
                        title="QUEST COMPLETED ✓"
                        variant="outline"
                        disabled={true}
                        style={styles.startButton}
                    />
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
        position: 'relative',
    },
    scrollContent: {
        padding: theme.spacing.xl,
        paddingTop: 60,
        paddingBottom: theme.spacing.xxxl,
    },
    backButton: {
        marginBottom: theme.spacing.xl,
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    questBadge: {
        backgroundColor: 'rgba(74, 144, 226, 0.2)',
        borderWidth: 1,
        borderColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.sm,
        marginBottom: theme.spacing.md,
    },
    badgeText: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.primary,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.wide,
    },
    questTitle: {
        fontSize: theme.fontSizes.huge,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.textPrimary,
        letterSpacing: theme.letterSpacing.normal,
    },
    completedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: theme.spacing.md,
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.md,
    },
    completedText: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.success,
        fontWeight: theme.fontWeights.bold,
        marginLeft: theme.spacing.xs,
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    iconCircle: {
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        borderWidth: 2,
        borderColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    progressCard: {
        marginBottom: theme.spacing.lg,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.md,
        color: theme.colors.primary,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.wide,
        marginBottom: theme.spacing.lg,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: theme.spacing.lg,
    },
    statItem: {
        alignItems: 'center',
    },
    statLabel: {
        fontSize: theme.fontSizes.xs,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xs,
    },
    statValue: {
        fontSize: theme.fontSizes.xxxl,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.textPrimary,
    },
    statDivider: {
        width: 1,
        backgroundColor: theme.colors.border,
    },
    progressBar: {
        marginTop: theme.spacing.md,
    },
    rewardCard: {
        alignItems: 'center',
        marginBottom: theme.spacing.lg,
    },
    rewardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    rewardXp: {
        fontSize: theme.fontSizes.xxxl,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.primary,
        marginLeft: theme.spacing.md,
    },
    rewardDescription: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
    instructionsCard: {
        marginBottom: theme.spacing.lg,
    },
    instructionItem: {
        flexDirection: 'row',
        marginBottom: theme.spacing.lg,
    },
    instructionNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.md,
    },
    instructionNumberText: {
        fontSize: theme.fontSizes.sm,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.background,
    },
    instructionText: {
        flex: 1,
        fontSize: theme.fontSizes.sm,
        color: theme.colors.textPrimary,
        lineHeight: 22,
    },
    tipsSection: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        marginBottom: theme.spacing.lg,
    },
    tipsText: {
        flex: 1,
        fontSize: theme.fontSizes.sm,
        color: theme.colors.primary,
        marginLeft: theme.spacing.sm,
        lineHeight: 20,
    },
    startButton: {
        marginTop: theme.spacing.md,
    },
});
