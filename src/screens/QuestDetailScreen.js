import React, { useState, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    Image, TouchableOpacity, Dimensions,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import CyberCard from '../components/CyberCard';
import CyberButton from '../components/CyberButton';
import ProgressBar from '../components/ProgressBar';
import CornerBrackets from '../components/CornerBrackets';
import { useUser } from '../contexts/UserContext';
import { getExerciseMedia } from '../constants/exerciseMedia';
import theme from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Static Data ────────────────────────────────────────────────────────────

const EXERCISE_INSTRUCTIONS = {
    'PUSH-UPS': [
        'Start in a plank position with hands shoulder-width apart',
        'Keep your body in a straight line from head to heels',
        'Lower your body until chest nearly touches the floor',
        'Push back up to starting position',
        'Repeat for required reps',
    ],
    'SIT-UPS': [
        'Lie on your back with knees bent and feet flat',
        'Place hands behind your head or crossed on chest',
        'Engage core and lift upper body toward knees',
        'Lower back down with control',
        'Repeat for required reps',
    ],
    'SQUATS': [
        'Stand with feet shoulder-width apart',
        'Keep chest up and core engaged',
        'Lower hips back and down as if sitting in a chair',
        'Go down until thighs are parallel to floor',
        'Push through heels to return to standing',
    ],
    'PLANK': [
        'Start in forearm plank position with elbows under shoulders',
        'Maintain a straight line from head to heels',
        'Engage core, glutes, and legs simultaneously',
        'Keep hips level — do not let them rise or sag',
        'Breathe steadily and hold for the required duration',
    ],
    'BURPEES': [
        'Stand with feet shoulder-width apart',
        'Squat down and place both hands firmly on the floor',
        'Jump both feet back into a high plank position',
        'Perform an optional push-up for added intensity',
        'Jump feet toward hands, then explosively jump into the air',
    ],
    'PULL-UPS': [
        'Grip the pull-up bar with hands slightly wider than shoulder-width',
        'Hang with arms fully extended and shoulders engaged',
        'Pull your body up by driving elbows toward the floor',
        'Continue until chin clears the bar',
        'Lower back to the dead hang position with control',
    ],
    'RUNNING': [
        'Maintain a natural, upright posture with a slight forward lean',
        'Land mid-foot directly beneath your hips to reduce impact',
        'Keep your gaze 10–15 feet ahead and shoulders relaxed',
        'Breathe rhythmically — inhale for 2–3 strides, exhale for 2',
        'Maintain a consistent cadence and pace throughout',
    ],
    'JUMPING_JACKS': [
        'Stand with feet together and arms resting at your sides',
        'Jump feet out to shoulder-width while raising arms overhead',
        'Immediately jump feet back together and lower arms',
        'Maintain a steady, rhythmic pace — do not rush',
        'Keep core engaged and knees slightly bent on each landing',
    ],
    'MOUNTAIN_CLIMBERS': [
        'Start in a high plank position — hands directly under shoulders',
        'Brace your core and keep your back flat throughout',
        'Drive your right knee toward your chest explosively',
        'Quickly switch — extend the right leg back while driving the left',
        'Alternate legs at speed while keeping hips level and steady',
    ],
    'LUNGES': [
        'Stand tall with feet hip-width apart and hands on hips',
        'Step forward with one leg, landing heel-first',
        'Lower your hips until both knees form 90-degree angles',
        'Ensure your front shin is vertical and knee is above ankle',
        'Push through the front heel to return to start; alternate legs',
    ],
    'DEADLIFT': [
        'Stand with feet hip-width apart, barbell over mid-foot',
        'Hinge at hips and grip bar just outside your legs',
        'Brace your core, keep your chest up, and back flat',
        'Drive through the floor, extending hips and knees together',
        'Lock out at the top, then lower the bar with control',
    ],
    'BENCH_PRESS': [
        'Lie back on the bench with eyes under the bar',
        'Grip bar slightly wider than shoulder-width with wrists straight',
        'Unrack and bring bar to mid-chest level',
        'Lower with control until bar lightly touches chest',
        'Press bar back up in a slight arc to the starting position',
    ],
    'SHOULDER_PRESS': [
        'Sit or stand with dumbbells at shoulder height, palms facing forward',
        'Brace core and keep lower back neutral',
        'Press the weights overhead until arms are fully extended',
        'Avoid shrugging shoulders at the top of the movement',
        'Lower weights back to shoulder level with control',
    ],
    'LAT_PULLDOWN': [
        'Sit at the machine with thighs secured under the pad',
        'Grip the bar wider than shoulder-width, palms facing forward',
        'Retract shoulder blades and lean back slightly',
        'Pull bar down to upper chest by driving elbows toward the floor',
        'Slowly return bar to start with full arm extension',
    ],
};

const EXERCISE_PRECAUTIONS = {
    'PUSH-UPS':        'Avoid arching your back or letting your hips sag to prevent lower back strain.',
    'SIT-UPS':         'Do not pull on your neck; use your core to lift your torso, not momentum.',
    'SQUATS':          'Ensure knees track over toes and do not cave inward. Keep weight on your whole foot.',
    'PLANK':           'Stop immediately if you feel sharp pain in your lower back or shoulders.',
    'BURPEES':         'Land softly with knees slightly bent. Avoid locking joints on the jump landing.',
    'PULL-UPS':        'Do not kip or use momentum. Controlled movement prevents shoulder and elbow injuries.',
    'RUNNING':         'Wear proper supportive footwear. Start slow — do not over-stride to prevent shin splints.',
    'JUMPING_JACKS':   'Monitor heart rate. Stay hydrated. If dizzy, stop and rest immediately.',
    'MOUNTAIN_CLIMBERS':'Maintain a neutral spine throughout. Do not let hips pike up or sag during the movement.',
    'LUNGES':          'Front knee should never extend past toes. Avoid torso leaning excessively forward.',
    'DEADLIFT':        'Never round your lower back. If form breaks, stop and reduce weight.',
    'BENCH_PRESS':     'Always use a spotter when lifting heavy. Keep feet flat on the floor throughout.',
    'SHOULDER_PRESS':  'Avoid arching lower back excessively — engage your core throughout the press.',
    'LAT_PULLDOWN':    'Do not pull the bar behind your neck. This places severe stress on the cervical spine.',
};

// ─── Video Tab Player ────────────────────────────────────────────────────────

function VideoTab({ source }) {
    const player = useVideoPlayer(source, p => { 
        p.loop = true; 
        p.muted = true;
        p.play();
    });
    const videoViewRef = useRef(null);

    return (
        <View style={styles.videoContainer}>
            <VideoView
                ref={videoViewRef}
                player={player}
                style={styles.videoPlayer}
                contentFit="cover"
                nativeControls={false}
            />
            <TouchableOpacity 
                style={styles.fullscreenButton}
                onPress={() => videoViewRef.current?.enterFullscreen()}
            >
                <MaterialIcons name="fullscreen" size={28} color={theme.colors.primary} />
            </TouchableOpacity>
        </View>
    );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function QuestDetailScreen({ route, navigation }) {
    const { quest } = route.params;
    const { userProfile } = useUser();

    const gender = userProfile?.gender?.toLowerCase() === 'female' ? 'female' : 'male';
    const media = getExerciseMedia(quest.dbKey || quest.name, gender);

    const [activeVideoIdx, setActiveVideoIdx] = useState(0);

    const instructions =
        EXERCISE_INSTRUCTIONS[quest.name?.toUpperCase()] ||
        EXERCISE_INSTRUCTIONS[quest.dbKey?.toUpperCase()] || [
            'Perform the exercise with proper form',
            'Maintain steady breathing throughout',
            'Rest between sets if needed',
            'Track your progress after each rep',
        ];

    const precaution =
        EXERCISE_PRECAUTIONS[quest.name?.toUpperCase()] ||
        EXERCISE_PRECAUTIONS[quest.dbKey?.toUpperCase()] ||
        'Maintain proper form to maximize benefits and prevent injury.';

    const progress = quest.target > 0 ? quest.current / quest.target : 0;
    const isCompleted = quest.completed;
    const videos = media?.videos || [];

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
                            <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                            <Text style={styles.completedText}>COMPLETED</Text>
                        </View>
                    )}
                </View>

                {/* ── Exercise Image Banner ─────────────────────────────── */}
                {media?.image ? (
                    <View style={styles.imageBannerContainer}>
                        <Image
                            source={media.image}
                            style={[
                                styles.imageBanner,
                                media.aspectRatio > 1.5
                                    ? styles.imageBannerWide      // landscape
                                    : media.aspectRatio < 0.9
                                    ? styles.imageBannerPortrait  // portrait
                                    : styles.imageBannerSquare,   // square/standard
                            ]}
                            resizeMode="cover"
                        />
                        {/* Cyberpunk overlay bottom gradient */}
                        <View style={styles.imageOverlay} />
                        <View style={styles.imageLabelRow}>
                            <MaterialIcons name="fitness-center" size={14} color={theme.colors.primary} />
                            <Text style={styles.imageLabel}>{quest.name}</Text>
                        </View>
                    </View>
                ) : (
                    /* Fallback icon when no image exists */
                    <View style={styles.iconContainer}>
                        <View style={styles.iconCircle}>
                            <MaterialIcons
                                name={quest.icon || 'fitness-center'}
                                size={80}
                                color={isCompleted ? theme.colors.success : theme.colors.primary}
                            />
                        </View>
                    </View>
                )}

                {/* ── Video Player ─────────────────────────────────────── */}
                {videos.length > 0 && (
                    <CyberCard variant="bordered" style={styles.videoCard}>
                        <Text style={styles.sectionTitle}>▶ EXERCISE VIDEOS</Text>

                        {/* Tab row — only shown if more than 1 video */}
                        {videos.length > 1 && (
                            <View style={styles.videoTabRow}>
                                {videos.map((v, i) => (
                                    <TouchableOpacity
                                        key={i}
                                        style={[styles.videoTab, activeVideoIdx === i && styles.videoTabActive]}
                                        onPress={() => setActiveVideoIdx(i)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[styles.videoTabText, activeVideoIdx === i && styles.videoTabTextActive]}>
                                            {v.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Active video */}
                        <VideoTab
                            key={activeVideoIdx}
                            source={videos[activeVideoIdx]?.source}
                        />
                        <Text style={styles.videoHint}>Tap video for controls • Pinch to zoom</Text>
                    </CyberCard>
                )}

                {/* ── Progress Status ──────────────────────────────────── */}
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
                            <Text style={styles.statValue}>{Math.max(0, quest.target - quest.current)}</Text>
                        </View>
                    </View>
                    <ProgressBar progress={progress} height={12} showPercentage style={styles.progressBar} />
                </CyberCard>

                {/* ── Quest Reward ─────────────────────────────────────── */}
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

                {/* ── How to Perform ────────────────────────────────────── */}
                <CyberCard variant="bordered" style={styles.instructionsCard}>
                    <Text style={styles.sectionTitle}>HOW TO PERFORM</Text>
                    {instructions.map((step, i) => (
                        <View key={i} style={styles.instructionItem}>
                            <View style={styles.instructionNumber}>
                                <Text style={styles.instructionNumberText}>{i + 1}</Text>
                            </View>
                            <Text style={styles.instructionText}>{step}</Text>
                        </View>
                    ))}
                </CyberCard>

                {/* ── Precaution ────────────────────────────────────────── */}
                <View style={styles.precautionSection}>
                    <MaterialIcons name="warning" size={18} color={theme.colors.danger} style={{ marginRight: 8 }} />
                    <Text style={styles.precautionText}>PRECAUTION: {precaution}</Text>
                </View>

                {/* ── Action Button ─────────────────────────────────────── */}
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
                        disabled
                        style={styles.startButton}
                    />
                )}
            </ScrollView>
        </View>
    );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollContent: {
        paddingHorizontal: theme.spacing.xl,
        paddingTop: 60,
        paddingBottom: theme.spacing.xxxl,
    },
    backButton:   { marginBottom: theme.spacing.lg },

    // Header
    header: { alignItems: 'center', marginBottom: theme.spacing.lg },
    questBadge: {
        backgroundColor: 'rgba(74,144,226,0.2)',
        borderWidth: 1, borderColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.sm, marginBottom: theme.spacing.sm,
    },
    badgeText: {
        fontSize: theme.fontSizes.xs, color: theme.colors.primary,
        fontWeight: theme.fontWeights.bold, letterSpacing: theme.letterSpacing.wide,
    },
    questTitle: {
        fontSize: theme.fontSizes.huge, fontWeight: theme.fontWeights.bold,
        color: theme.colors.textPrimary, letterSpacing: theme.letterSpacing.normal,
        textAlign: 'center',
    },
    completedBadge: {
        flexDirection: 'row', alignItems: 'center', marginTop: theme.spacing.sm,
        backgroundColor: 'rgba(0,255,136,0.1)',
        paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.md,
    },
    completedText: {
        fontSize: theme.fontSizes.sm, color: theme.colors.success,
        fontWeight: theme.fontWeights.bold, marginLeft: theme.spacing.xs,
    },

    // Image Banner
    imageBannerContainer: {
        marginBottom: theme.spacing.lg,
        borderRadius: theme.borderRadius.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(74,144,226,0.35)',
        position: 'relative',
    },
    imageBanner:         { width: '100%', height: 220 },
    imageBannerWide:     { height: 200 },
    imageBannerPortrait: { height: 280 },
    imageBannerSquare:   { height: 240 },
    imageOverlay: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
        backgroundColor: 'transparent',
        // Fading gradient overlay for the label
        borderBottomLeftRadius: theme.borderRadius.md,
        borderBottomRightRadius: theme.borderRadius.md,
    },
    imageLabelRow: {
        position: 'absolute', bottom: 8, left: 12,
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8, paddingVertical: 4,
        borderRadius: 4,
    },
    imageLabel: {
        fontSize: theme.fontSizes.xs, color: theme.colors.primary,
        fontWeight: 'bold', letterSpacing: 1.5, marginLeft: 5,
    },

    // Icon fallback
    iconContainer: { alignItems: 'center', marginBottom: theme.spacing.xl },
    iconCircle: {
        width: 160, height: 160, borderRadius: 80,
        backgroundColor: 'rgba(74,144,226,0.1)',
        borderWidth: 2, borderColor: theme.colors.primary,
        justifyContent: 'center', alignItems: 'center',
    },

    // Video
    videoCard: { marginBottom: theme.spacing.lg },
    videoTabRow: {
        flexDirection: 'row', flexWrap: 'wrap',
        marginBottom: theme.spacing.md, gap: 6,
    },
    videoTab: {
        paddingHorizontal: 14, paddingVertical: 6,
        borderRadius: 4, borderWidth: 1,
        borderColor: 'rgba(74,144,226,0.3)',
        backgroundColor: 'transparent',
    },
    videoTabActive: {
        backgroundColor: 'rgba(74,144,226,0.2)',
        borderColor: theme.colors.primary,
    },
    videoTabText: {
        fontFamily: theme.fonts.mono, fontSize: 12,
        color: theme.colors.textSecondary, letterSpacing: 1,
    },
    videoTabTextActive: { color: theme.colors.primary, fontWeight: 'bold' },
    videoContainer: {
        position: 'relative',
        width: '100%', height: 220,
        borderRadius: theme.borderRadius.sm,
        overflow: 'hidden',
        backgroundColor: '#000',
    },
    videoPlayer: {
        width: '100%', height: '100%',
    },
    fullscreenButton: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: 4,
        padding: 4,
    },
    videoHint: {
        fontFamily: theme.fonts.mono, fontSize: 10,
        color: theme.colors.textTertiary, textAlign: 'center',
        marginTop: 6, letterSpacing: 0.5,
    },

    // Progress
    progressCard: { marginBottom: theme.spacing.lg },
    sectionTitle: {
        fontSize: theme.fontSizes.md, color: theme.colors.primary,
        fontWeight: theme.fontWeights.bold, letterSpacing: theme.letterSpacing.wide,
        marginBottom: theme.spacing.lg,
    },
    statsRow: {
        flexDirection: 'row', justifyContent: 'space-around',
        marginBottom: theme.spacing.lg,
    },
    statItem:    { alignItems: 'center' },
    statLabel:   { fontSize: theme.fontSizes.xs, color: theme.colors.textSecondary, marginBottom: theme.spacing.xs },
    statValue:   { fontSize: theme.fontSizes.xxxl, fontWeight: theme.fontWeights.bold, color: theme.colors.textPrimary },
    statDivider: { width: 1, backgroundColor: theme.colors.border },
    progressBar: { marginTop: theme.spacing.md },

    // Reward
    rewardCard: { alignItems: 'center', marginBottom: theme.spacing.lg },
    rewardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.md },
    rewardXp: {
        fontSize: theme.fontSizes.xxxl, fontWeight: theme.fontWeights.bold,
        color: theme.colors.primary, marginLeft: theme.spacing.md,
    },
    rewardDescription: {
        fontSize: theme.fontSizes.sm, color: theme.colors.textSecondary,
        textAlign: 'center', lineHeight: 20,
    },

    // Instructions
    instructionsCard: { marginBottom: theme.spacing.lg },
    instructionItem: { flexDirection: 'row', marginBottom: theme.spacing.lg },
    instructionNumber: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center', alignItems: 'center',
        marginRight: theme.spacing.md, flexShrink: 0,
    },
    instructionNumberText: {
        fontSize: theme.fontSizes.sm, fontWeight: theme.fontWeights.bold,
        color: theme.colors.background,
    },
    instructionText: {
        flex: 1, fontSize: theme.fontSizes.sm,
        color: theme.colors.textPrimary, lineHeight: 22,
    },

    // Precaution
    precautionSection: {
        flexDirection: 'row', alignItems: 'flex-start',
        backgroundColor: 'rgba(255,23,68,0.06)',
        borderWidth: 1, borderColor: 'rgba(255,23,68,0.3)',
        borderRadius: theme.borderRadius.md, padding: theme.spacing.md,
        marginBottom: theme.spacing.lg,
    },
    precautionText: {
        flex: 1, fontSize: theme.fontSizes.sm,
        color: theme.colors.danger, lineHeight: 20,
    },

    startButton: { marginTop: theme.spacing.md },
});
