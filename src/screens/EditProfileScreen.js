import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useUser } from '../contexts/UserContext';
import { useAuth } from '../contexts/AuthContext';
import CyberCard from '../components/CyberCard';
import CyberInput from '../components/CyberInput';
import CyberButton from '../components/CyberButton';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';
import { WorkoutService } from '../services/WorkoutService';

export default function EditProfileScreen({ navigation }) {
    const { userProfile, updateUserProfile } = useUser();
    const { logout } = useAuth();

    const [name, setName] = useState(userProfile?.name || '');
    const [age, setAge] = useState(userProfile?.age?.toString() || '');
    const [height, setHeight] = useState(userProfile?.height?.toString() || '');
    const [weight, setWeight] = useState(userProfile?.weight?.toString() || '');
    const [gender, setGender] = useState(userProfile?.gender || 'Male');
    const [fitnessGoal, setFitnessGoal] = useState(userProfile?.fitnessGoal || 'Strength');
    const [activityLevel, setActivityLevel] = useState(userProfile?.activityLevel || 'Moderate');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        try {
            setLoading(true);
            const oldProfile = userProfile;

            const updates = {
                name,
                age: parseInt(age),
                height: parseFloat(height),
                weight: parseFloat(weight),
                gender,
                fitnessGoal,
                activityLevel,
            };

            await updateUserProfile(updates);

            // Re-generate today's workout if ANY core parameter changes that affects scaling
            const needsRegeneration = 
                oldProfile?.fitnessGoal !== fitnessGoal ||
                oldProfile?.activityLevel !== activityLevel ||
                oldProfile?.age?.toString() !== age ||
                oldProfile?.weight?.toString() !== weight ||
                oldProfile?.height?.toString() !== height;

            if (needsRegeneration) {
                console.log(`[EditProfileScreen] Core stats changed. Sweeping old workouts and regenerating...`);
                // Clear any duplicates / old workouts for today
                await WorkoutService.deleteTodaysWorkouts(userProfile.uid);
                
                // Generate exactly one new one
                const updatedProfile = { ...userProfile, ...updates };
                await WorkoutService.generateDailyWorkout(updatedProfile);
            }

            Alert.alert('Success', 'Profile updated successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile');
            console.error('Profile update error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', style: 'destructive', onPress: logout }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <CornerBrackets size={30} thickness={2} />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
                    <Text style={styles.backText}>BACK TO STATUS</Text>
                </TouchableOpacity>

                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Ionicons name="person-circle" size={80} color={theme.colors.primary} />
                    </View>
                    <Text style={styles.title}>EDIT PROFILE</Text>
                    <Text style={styles.subtitle}>UPDATE YOUR PLAYER DATA</Text>
                </View>

                {/* Personal Info */}
                <CyberCard variant="bordered" style={styles.section}>
                    <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>

                    <CyberInput
                        label="PLAYER NAME"
                        value={name}
                        onChangeText={setName}
                        placeholder="Enter your name"
                    />

                    <View style={styles.row}>
                        <View style={styles.halfInput}>
                            <CyberInput
                                label="AGE"
                                value={age}
                                onChangeText={setAge}
                                placeholder="Age"
                                keyboardType="numeric"
                            />
                        </View>
                        <View style={styles.halfInput}>
                            <Text style={styles.pickerLabel}>GENDER</Text>
                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={gender}
                                    onValueChange={setGender}
                                    style={styles.picker}
                                    dropdownIconColor={theme.colors.primary}
                                >
                                    <Picker.Item label="Male" value="Male" />
                                    <Picker.Item label="Female" value="Female" />
                                    <Picker.Item label="Other" value="Other" />
                                </Picker>
                            </View>
                        </View>
                    </View>
                </CyberCard>

                {/* Physical Stats */}
                <CyberCard variant="bordered" style={styles.section}>
                    <Text style={styles.sectionTitle}>PHYSICAL SPECIFICATIONS</Text>

                    <View style={styles.row}>
                        <View style={styles.halfInput}>
                            <CyberInput
                                label="HEIGHT (CM)"
                                value={height}
                                onChangeText={setHeight}
                                placeholder="Height"
                                keyboardType="numeric"
                            />
                        </View>
                        <View style={styles.halfInput}>
                            <CyberInput
                                label="WEIGHT (KG)"
                                value={weight}
                                onChangeText={setWeight}
                                placeholder="Weight"
                                keyboardType="numeric"
                            />
                        </View>
                    </View>
                </CyberCard>

                {/* Fitness Goals */}
                <CyberCard variant="bordered" style={styles.section}>
                    <Text style={styles.sectionTitle}>FITNESS OBJECTIVES</Text>

                    <Text style={styles.pickerLabel}>PRIMARY GOAL</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={fitnessGoal}
                            onValueChange={setFitnessGoal}
                            style={styles.picker}
                            dropdownIconColor={theme.colors.primary}
                        >
                            <Picker.Item label="Strength" value="Strength" />
                            <Picker.Item label="Endurance" value="Endurance" />
                            <Picker.Item label="Fat Loss" value="Fat Loss" />
                            <Picker.Item label="Muscle Gain" value="Muscle Gain" />
                        </Picker>
                    </View>

                    <Text style={styles.pickerLabel}>ACTIVITY LEVEL</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={activityLevel}
                            onValueChange={setActivityLevel}
                            style={styles.picker}
                            dropdownIconColor={theme.colors.primary}
                        >
                            <Picker.Item label="Beginner" value="Beginner" />
                            <Picker.Item label="Moderate" value="Moderate" />
                            <Picker.Item label="Advanced" value="Advanced" />
                        </Picker>
                    </View>
                </CyberCard>

                {/* Action Buttons */}
                <CyberButton
                    title="SAVE CHANGES"
                    variant="filled"
                    onPress={handleSave}
                    loading={loading}
                    style={styles.saveButton}
                />

                <CyberButton
                    title="LOGOUT"
                    variant="danger"
                    onPress={handleLogout}
                    style={styles.logoutButton}
                />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollContent: {
        padding: theme.spacing.xl,
        paddingTop: 60,
        paddingBottom: theme.spacing.xxxl,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    backText: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.primary,
        marginLeft: theme.spacing.sm,
        letterSpacing: theme.letterSpacing.tight,
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing.xxxl,
    },
    avatarContainer: {
        marginBottom: theme.spacing.lg,
    },
    title: {
        fontSize: theme.fontSizes.xxxl,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.primary,
        letterSpacing: theme.letterSpacing.wide,
        marginBottom: theme.spacing.xs,
    },
    subtitle: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.textSecondary,
        letterSpacing: theme.letterSpacing.tight,
    },
    section: {
        marginBottom: theme.spacing.lg,
        padding: theme.spacing.xl,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.md,
        color: theme.colors.primary,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.wide,
        marginBottom: theme.spacing.lg,
    },
    row: {
        flexDirection: 'row',
        gap: theme.spacing.md,
    },
    halfInput: {
        flex: 1,
    },
    pickerLabel: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.sm,
        letterSpacing: theme.letterSpacing.tight,
    },
    pickerContainer: {
        backgroundColor: theme.colors.backgroundSecondary,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        borderRadius: theme.borderRadius.md,
        marginBottom: theme.spacing.lg,
    },
    picker: {
        color: theme.colors.textPrimary,
        height: 50,
    },
    saveButton: {
        marginTop: theme.spacing.lg,
    },
    logoutButton: {
        marginTop: theme.spacing.md,
    },
});
