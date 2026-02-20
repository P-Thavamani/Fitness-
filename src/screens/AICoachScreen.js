import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import CyberCard from '../components/CyberCard';
import CyberButton from '../components/CyberButton';
import BottomNavigation from '../components/BottomNavigation';
import theme from '../constants/theme';

export default function AICoachScreen({ navigation }) {
  const { userProfile } = useUser();

  if (!userProfile) return null;

  const messages = [
    {
      type: 'system',
      time: '14:00:23',
      text: `Initializing training protocol for User [S-RANK]...\n\nAnalyzing recent biomechanical data. Performance metrics indicate a 4.2% increase in explosive power since last session.`,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Status Header */}
      <View style={styles.statusHeader}>
        <View style={styles.statusLeft}>
          <MaterialCommunityIcons name="lungs" size={24} color={theme.colors.primary} />
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>STATUS: CONNECTED</Text>
            <Text style={styles.statusSubtitle}>SYNCING NEURAL LINK...</Text>
          </View>
        </View>
        <View style={styles.statusRight}>
          <Ionicons name="cloud-upload-outline" size={20} color={theme.colors.primary} />
          <Ionicons name="videocam-outline" size={20} color={theme.colors.primary} style={{ marginLeft: 12 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* System Messages */}
        {messages.map((message, index) => (
          <View key={index} style={styles.messageContainer}>
            <View style={styles.messageHeader}>
              <Text style={styles.messageLabel}>SYSTEM</Text>
              <Text style={styles.messageTime}>{message.time}</Text>
            </View>
            <CyberCard variant="bordered" style={styles.messageCard}>
              <Text style={styles.messageText}>{message.text}</Text>
            </CyberCard>
          </View>
        ))}

        {/* User Message Example */}
        <View style={styles.userMessageContainer}>
          <Text style={styles.userMessageTime}>14:03:45 USER</Text>
          <View style={styles.userMessageBubble}>
            <Text style={styles.userMessageText}>/check_rank</Text>
          </View>
        </View>

        {/* Profile Assessment */}
        <CyberCard variant="bordered" style={styles.assessmentCard}>
          <Text style={styles.assessmentTitle}>Current Profile Assessment:</Text>
          <View style={styles.assessmentRow}>
            <View style={styles.assessmentStat}>
              <Text style={styles.assessmentLabel}>STRENGTH</Text>
              <View style={styles.assessmentValue}>
                <Text style={styles.assessmentNumber}>LVL {userProfile.stats.STR}</Text>
                <MaterialCommunityIcons name="arrow-up" size={16} color={theme.colors.success} />
              </View>
            </View>
            <View style={styles.assessmentStat}>
              <Text style={styles.assessmentLabel}>AGILITY</Text>
              <View style={styles.assessmentValue}>
                <Text style={styles.assessmentNumber}>LVL {userProfile.stats.AGI}</Text>
                <Text style={styles.assessmentChange}>-0.5</Text>
              </View>
            </View>
          </View>
        </CyberCard>

        {/* Warning */}
        <View style={styles.warningContainer}>
          <View style={styles.warningBadge}>
            <Text style={styles.warningLabel}>WARNING</Text>
          </View>
          <Text style={styles.warningTime}>14:05:00</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <CyberButton
            title="ACCEPT QUEST"
            variant="filled"
            onPress={() => navigation.navigate('Workout')}
            style={styles.actionButton}
          />
          <CyberButton
            title="DECLINE"
            variant="outline"
            onPress={() => { }}
            style={styles.actionButton}
          />
          <CyberButton
            title="/STATS"
            variant="outline"
            onPress={() => navigation.navigate('Profile')}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>

      {/* Command Input */}
      <View style={styles.commandInput}>
        <Text style={styles.commandPrompt}>CMD {'>'}</Text>
        <Text style={styles.commandPlaceholder}>ENTER COMMAND...</Text>
        <Ionicons name="arrow-forward" size={20} color={theme.colors.primary} />
      </View>

      <BottomNavigation navigation={navigation} activeScreen="AICoach" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusInfo: {
    marginLeft: theme.spacing.md,
  },
  statusTitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.normal,
  },
  statusSubtitle: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statusRight: {
    flexDirection: 'row',
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: 150,
  },
  messageContainer: {
    marginBottom: theme.spacing.lg,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  messageLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
  },
  messageTime: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  messageCard: {
    backgroundColor: 'rgba(0, 255, 229, 0.05)',
  },
  messageText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    lineHeight: 20,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
    marginBottom: theme.spacing.lg,
  },
  userMessageTime: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  userMessageBubble: {
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    maxWidth: '70%',
  },
  userMessageText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textPrimary,
  },
  assessmentCard: {
    marginBottom: theme.spacing.lg,
  },
  assessmentTitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  assessmentRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  assessmentStat: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.borderBlue,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
  },
  assessmentLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  assessmentValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assessmentNumber: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    marginRight: theme.spacing.xs,
  },
  assessmentChange: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  warningBadge: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderWidth: 1,
    borderColor: theme.colors.warning,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  warningLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.warning,
    fontWeight: theme.fontWeights.bold,
  },
  warningTime: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.sm,
  },
  actionButtons: {
    gap: theme.spacing.md,
  },
  actionButton: {
    marginTop: 0,
  },
  commandInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.backgroundSecondary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
  },
  commandPrompt: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    marginRight: theme.spacing.sm,
  },
  commandPlaceholder: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textTertiary,
  },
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
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  navLabelInactive: {
    color: theme.colors.textSecondary,
  },
});