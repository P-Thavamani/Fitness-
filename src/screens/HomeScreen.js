import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import BottomNavigation from '../components/BottomNavigation';
import ProgressBar from '../components/ProgressBar';
import theme from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const { userProfile } = useUser();

  if (!userProfile) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>LOADING PLAYER DATA...</Text>
        </View>
        <BottomNavigation navigation={navigation} activeScreen="Home" />
      </View>
    );
  }

  const xpCurrent = userProfile.currentXp || 0;
  const xpMax = userProfile.xpToNextLevel || 500;
  const xpProgress = xpMax > 0 ? xpCurrent / xpMax : 0;

  const attributes = [
    { key: 'STR', label: 'Strength', icon: 'fitness-center', value: userProfile.stats?.STR || 10 },
    { key: 'VIT', label: 'Vitality', icon: 'favorite', value: userProfile.stats?.VIT || 10 },
    { key: 'AGI', label: 'Agility', icon: 'directions-run', value: userProfile.stats?.AGI || 10 },
    { key: 'INT', label: 'Intelligence', icon: 'psychology', value: userProfile.stats?.INT || 10 },
    { key: 'PER', label: 'Perception', icon: 'visibility', value: userProfile.stats?.PER || 10 },
    { key: 'END', label: 'Endurance', icon: 'loop', value: userProfile.stats?.END || 10 },
  ];

  const bmi = userProfile.weight && userProfile.height
    ? (userProfile.weight / ((userProfile.height / 100) ** 2)).toFixed(1)
    : '--';

  return (
    <View style={styles.container}>
      {/* Manual corner brackets - no Fragment */}
      <View style={styles.cornerTL} />
      <View style={styles.cornerTR} />
      <View style={styles.cornerBL} />
      <View style={styles.cornerBR} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.systemText}>SYSTEM STATUS</Text>
          <View style={styles.onlineRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>ONLINE</Text>
          </View>
        </View>

        {/* Player Identity — tap to edit */}
        <TouchableOpacity
          style={styles.playerCard}
          onPress={() => navigation.navigate('EditProfile')}
          activeOpacity={0.8}
        >
          <View style={styles.avatarRing}>
            <MaterialIcons name="person" size={48} color={theme.colors.primary} />
          </View>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{(userProfile.name || 'PLAYER').toUpperCase()}</Text>
            <Text style={styles.playerRank}>E-Rank Hunter</Text>
            <View style={styles.editBadge}>
              <MaterialIcons name="edit" size={11} color={theme.colors.primary} />
              <Text style={styles.editBadgeText}>EDIT PROFILE</Text>
            </View>
          </View>
          <MaterialIcons name="chevron-right" size={20} color="rgba(74,144,226,0.4)" />
        </TouchableOpacity>

        {/* Level + XP */}
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <Text style={styles.levelLabel}>LEVEL</Text>
            <Text style={styles.levelValue}>LV. {userProfile.level || 1}</Text>
          </View>
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>Experience</Text>
            <Text style={styles.xpValue}>{xpCurrent} / {xpMax} EXP</Text>
          </View>
          <ProgressBar progress={xpProgress} height={6} style={styles.xpBar} />
          <Text style={styles.xpNotice}>
            System notification: {xpMax - xpCurrent} XP required to level up
          </Text>
        </View>

        {/* Quest Alert */}
        <TouchableOpacity
          style={styles.questAlert}
          onPress={() => navigation.navigate('Quests')}
          activeOpacity={0.7}
        >
          <MaterialIcons name="warning" size={18} color={theme.colors.warning} />
          <View style={styles.questAlertText}>
            <Text style={styles.questAlertTitle}>DAILY QUEST AVAILABLE</Text>
            <Text style={styles.questAlertSub}>Incomplete objectives detected • Tap to view</Text>
          </View>
          <MaterialIcons name="chevron-right" size={18} color={theme.colors.primary} />
        </TouchableOpacity>

        {/* Physical Index */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>PHYSICAL INDEX (BMI)</Text>
        </View>
        <View style={styles.physicalGrid}>
          <View style={styles.physicalCard}>
            <Text style={styles.physicalLabel}>BMI</Text>
            <Text style={styles.physicalValue}>{bmi}</Text>
          </View>
          <View style={[styles.physicalCard, styles.physicalCardMid]}>
            <Text style={styles.physicalLabel}>HEIGHT</Text>
            <Text style={styles.physicalValue}>{userProfile.height || '--'} cm</Text>
          </View>
          <View style={styles.physicalCard}>
            <Text style={styles.physicalLabel}>WEIGHT</Text>
            <Text style={styles.physicalValue}>{userProfile.weight || '--'} kg</Text>
          </View>
        </View>

        {/* Streak */}
        <View style={styles.streakCard}>
          <MaterialIcons name="local-fire-department" size={24} color={theme.colors.warning} />
          <View style={styles.streakInfo}>
            <Text style={styles.streakValue}>{userProfile.currentStreak || 0} Day Streak</Text>
            <Text style={styles.streakSub}>Keep going! Don't break the chain</Text>
          </View>
        </View>

        {/* Attributes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ATTRIBUTES</Text>
        </View>
        {attributes.map((attr) => (
          <View key={attr.key} style={styles.attrRow}>
            <MaterialIcons name={attr.icon} size={16} color={theme.colors.primary} />
            <Text style={styles.attrKey}>{attr.key}</Text>
            <Text style={styles.attrLabel}>{attr.label}</Text>
            <View style={styles.attrBarContainer}>
              <View
                style={[
                  styles.attrBar,
                  { width: `${Math.min(attr.value, 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.attrValue}>{attr.value}</Text>
          </View>
        ))}
      </ScrollView>

      <BottomNavigation navigation={navigation} activeScreen="Home" />
    </View>
  );
}

const C = 20; // corner size
const CT = 2; // corner thickness
const CC = 'rgba(74,144,226,0.4)'; // corner color

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000009',
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.primary,
    letterSpacing: 2,
  },
  // Corner brackets
  cornerTL: { position: 'absolute', top: 12, left: 12, width: C, height: C, borderTopWidth: CT, borderLeftWidth: CT, borderColor: CC },
  cornerTR: { position: 'absolute', top: 12, right: 12, width: C, height: C, borderTopWidth: CT, borderRightWidth: CT, borderColor: CC },
  cornerBL: { position: 'absolute', bottom: 12, left: 12, width: C, height: C, borderBottomWidth: CT, borderLeftWidth: CT, borderColor: CC },
  cornerBR: { position: 'absolute', bottom: 12, right: 12, width: C, height: C, borderBottomWidth: CT, borderRightWidth: CT, borderColor: CC },
  scrollContent: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 110,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  systemText: {
    fontFamily: theme.fonts.mono,
    fontSize: 11,
    color: theme.colors.textTertiary,
    letterSpacing: 3,
  },
  onlineRow: { flexDirection: 'row', alignItems: 'center' },
  onlineDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: theme.colors.success,
    marginRight: 6,
  },
  onlineText: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.success,
    letterSpacing: 1,
  },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#05050F',
    borderWidth: 1,
    borderColor: 'rgba(74,144,226,0.4)',
    borderRadius: 4,
    padding: 16,
    marginBottom: 12,
  },
  avatarRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(74,144,226,0.08)',
    marginRight: 14,
  },
  playerInfo: { flex: 1 },
  playerName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    letterSpacing: 2,
    marginBottom: 4,
  },
  playerRank: {
    fontFamily: theme.fonts.mono,
    fontSize: 11,
    color: theme.colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 8,
  },
  editBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74,144,226,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(74,144,226,0.25)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 2,
    alignSelf: 'flex-start',
  },
  editBadgeText: {
    fontFamily: theme.fonts.mono,
    fontSize: 9,
    color: theme.colors.primary,
    letterSpacing: 1,
    marginLeft: 4,
  },
  levelCard: {
    backgroundColor: '#05050F',
    borderWidth: 1,
    borderColor: 'rgba(74,144,226,0.25)',
    borderRadius: 4,
    padding: 14,
    marginBottom: 10,
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  levelLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  levelValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  xpLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.textSecondary,
  },
  xpValue: {
    fontFamily: theme.fonts.mono,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  xpBar: { marginBottom: 6 },
  xpNotice: {
    fontFamily: theme.fonts.mono,
    fontSize: 13,
    color: theme.colors.textTertiary,
    letterSpacing: 0.5,
  },
  questAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,152,0,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,152,0,0.35)',
    borderRadius: 4,
    padding: 11,
    marginBottom: 20,
  },
  questAlertText: { flex: 1, marginLeft: 10 },
  questAlertTitle: {
    fontFamily: theme.fonts.mono,
    fontSize: 11,
    color: theme.colors.warning,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  questAlertSub: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74,144,226,0.15)',
    marginBottom: 10,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontFamily: theme.fonts.mono,
    fontSize: 18,
    color: theme.colors.primary,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  physicalGrid: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  physicalCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#05050F',
    borderWidth: 1,
    borderColor: 'rgba(74,144,226,0.18)',
    borderRadius: 4,
    paddingVertical: 12,
  },
  physicalCardMid: {
    marginHorizontal: 6,
  },
  physicalLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 14,
    color: theme.colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 6,
  },
  physicalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  attrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  attrKey: {
    fontFamily: theme.fonts.mono,
    fontSize: 14,
    color: theme.colors.primary,
    width: 38,
    marginLeft: 7,
    letterSpacing: 1,
  },
  attrLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: 'bold',
    width: 100,
  },
  attrBarContainer: {
    flex: 1,
    height: 5,
    backgroundColor: '#111',
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  attrBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 3,
  },
  attrValue: {
    fontFamily: theme.fonts.mono,
    fontSize: 18,
    color: theme.colors.textPrimary,
    width: 30,
    textAlign: 'right',
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,152,0,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,152,0,0.25)',
    borderRadius: 4,
    padding: 13,
    marginTop: 0,
    marginBottom: 20,
  },
  streakInfo: { marginLeft: 12 },
  streakValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.warning,
  },
  streakSub: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});