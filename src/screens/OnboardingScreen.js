import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import { AppConstants } from '../constants/AppConstants';
import CyberButton from '../components/CyberButton';
import CyberInput from '../components/CyberInput';
import CyberCard from '../components/CyberCard';
import ProgressBar from '../components/ProgressBar';
import theme from '../constants/theme';

export default function OnboardingScreen() {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male',
    height: '',
    weight: '',
    fitnessGoal: AppConstants.FITNESS_GOALS[0],
    activityLevel: AppConstants.ACTIVITY_LEVELS[0],
  });
  const [loading, setLoading] = useState(false);
  const { createUserProfile } = useUser();

  const handleSubmit = async () => {
    // Validation
    if (!formData.name || !formData.age || !formData.height || !formData.weight) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const age = parseInt(formData.age);
    const height = parseFloat(formData.height);
    const weight = parseFloat(formData.weight);

    if (age < 13 || age > 100) {
      Alert.alert('Error', 'Age must be between 13 and 100');
      return;
    }

    if (height < 100 || height > 250) {
      Alert.alert('Error', 'Height must be between 100 and 250 cm');
      return;
    }

    if (weight < 30 || weight > 300) {
      Alert.alert('Error', 'Weight must be between 30 and 300 kg');
      return;
    }

    setLoading(true);
    const result = await createUserProfile({
      ...formData,
      age,
      height,
      weight,
    });

    if (!result.success) {
      Alert.alert('Error', result.error);
    }
    setLoading(false);
  };

  const updateFormData = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  // Calculate form completion
  const filledFields = Object.values(formData).filter(val => val !== '').length;
  const totalFields = Object.keys(formData).length;
  const progress = filledFields / totalFields;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Alert Header */}
        <CyberCard variant="bordered" style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <Ionicons name="warning" size={24} color={theme.colors.primary} />
            <Text style={styles.alertTitle}>ALERT: NEW PLAYER DETECTED</Text>
          </View>
          <Text style={styles.alertText}>
            The Great Architect has issued a challenge. Complete registration to begin your journey.
          </Text>
        </CyberCard>

        {/* Identity Calibration */}
        <Text style={styles.sectionTitle}>IDENTITY CALIBRATION</Text>

        <CyberInput
          label="NAME / ALIAS"
          value={formData.name}
          onChangeText={(value) => updateFormData('name', value)}
          placeholder="Enter your name"
        />

        <CyberInput
          label="AGE"
          value={formData.age}
          onChangeText={(value) => updateFormData('age', value)}
          placeholder="Enter your age"
          keyboardType="numeric"
        />

        <View style={styles.inputGroup}>
          <Text style={styles.label}>GENDER IDENTIFIER</Text>
          <View style={styles.pickerWrapper}>
            <Ionicons
              name="male-female"
              size={20}
              color={theme.colors.primary}
              style={styles.pickerIcon}
            />
            <Picker
              selectedValue={formData.gender}
              onValueChange={(value) => updateFormData('gender', value)}
              style={styles.picker}
              dropdownIconColor={theme.colors.primary}
            >
              <Picker.Item label="Male" value="male" />
              <Picker.Item label="Female" value="female" />
              <Picker.Item label="Other" value="other" />
            </Picker>
          </View>
        </View>

        {/* Biological Specs */}
        <Text style={styles.sectionTitle}>BIOLOGICAL SPECIFICATIONS</Text>

        <View style={styles.row}>
          <CyberInput
            label="HEIGHT (CM)"
            value={formData.height}
            onChangeText={(value) => updateFormData('height', value)}
            placeholder="000"
            keyboardType="numeric"
            style={styles.halfInput}
          />
          <CyberInput
            label="WEIGHT (KG)"
            value={formData.weight}
            onChangeText={(value) => updateFormData('weight', value)}
            placeholder="00.0"
            keyboardType="numeric"
            style={styles.halfInput}
          />
        </View>

        {/* Objectives */}
        <Text style={styles.sectionTitle}>OBJECTIVE & RANK</Text>

        <View style={styles.objectiveGrid}>
          {AppConstants.FITNESS_GOALS.map((goal) => (
            <CyberButton
              key={goal}
              title={goal.toUpperCase()}
              variant={formData.fitnessGoal === goal ? 'filled' : 'outline'}
              onPress={() => updateFormData('fitnessGoal', goal)}
              style={styles.objectiveButton}
              textStyle={styles.objectiveButtonText}
            />
          ))}
        </View>

        {/* Difficulty */}
        <Text style={styles.sectionTitle}>SELECT DIFFICULTY</Text>

        <View style={styles.inputGroup}>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={formData.activityLevel}
              onValueChange={(value) => updateFormData('activityLevel', value)}
              style={styles.picker}
              dropdownIconColor={theme.colors.primary}
            >
              {AppConstants.ACTIVITY_LEVELS.map(level => (
                <Picker.Item key={level} label={level} value={level} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Submit */}
        <CyberButton
          title="[CONFIRM REGISTRATION] →"
          onPress={handleSubmit}
          loading={loading}
          variant="filled"
          style={styles.submitButton}
        />

        {/* Progress */}
        <View style={styles.progressSection}>
          <Text style={styles.progressText}>EXPLORING PLAYER DATA...</Text>
          <ProgressBar progress={progress} height={6} />
          <View style={styles.progressStats}>
            <Text style={styles.progressStat}>LVL.01</Text>
            <Text style={styles.progressStat}>{filledFields}/{totalFields} FIELDS</Text>
          </View>
        </View>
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
    paddingTop: 50,
  },
  alertCard: {
    backgroundColor: 'rgba(0, 255, 229, 0.1)',
    borderColor: theme.colors.primary,
    marginBottom: theme.spacing.xl,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  alertTitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    marginLeft: theme.spacing.sm,
    letterSpacing: theme.letterSpacing.normal,
  },
  alertText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.normal,
    marginBottom: theme.spacing.sm,
    textTransform: 'uppercase',
  },
  pickerWrapper: {
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: theme.spacing.md,
  },
  pickerIcon: {
    marginRight: theme.spacing.sm,
  },
  picker: {
    flex: 1,
    color: theme.colors.textPrimary,
    height: 50,
  },
  objectiveGrid: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  objectiveButton: {
    marginBottom: 0,
  },
  objectiveButtonText: {
    fontSize: theme.fontSizes.sm,
  },
  submitButton: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  progressSection: {
    marginTop: theme.spacing.lg,
  },
  progressText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.normal,
    marginBottom: theme.spacing.sm,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  progressStat: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textTertiary,
    letterSpacing: theme.letterSpacing.tight,
  },
});