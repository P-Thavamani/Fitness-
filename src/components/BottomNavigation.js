import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import theme from '../constants/theme';

// Use app's primary color #4A90E2 for full consistency
const ACTIVE_COLOR = theme.colors.primary;     // #4A90E2 - matches all screens
const INACTIVE_COLOR = 'rgba(74,144,226,0.35)'; // dimmed version of same
const BG_COLOR = '#000009';

const NAV_ITEMS = [
  { name: 'Home',   route: 'Home',   icon: 'home',          label: 'HOME'     },
  { name: 'Quests', route: 'Quests', icon: 'bolt',           label: 'QUESTS'   },
  { name: 'AICoach', route: 'AICoach', icon: 'smart-toy',      label: 'AI COACH' },
  { name: 'Stats',   route: 'Stats',   icon: 'person-search',  label: 'STATS'  },
];

export default function BottomNavigation({ navigation, activeScreen = 'Home' }) {
  return (
    <View style={styles.container}>
      {/* Glowing top border line */}
      <View style={styles.topBorder} />

      {NAV_ITEMS.map((item) => {
        const isActive = activeScreen === item.name;
        return (
          <TouchableOpacity
            key={item.name}
            style={styles.navItem}
            onPress={() => { if (!isActive) navigation.navigate(item.route); }}
            activeOpacity={0.7}
          >
            {/* Active indicator bar at top */}
            {isActive && <View style={styles.activeBar} />}

            {/* Icon */}
            <MaterialIcons
              name={item.icon}
              size={22}
              color={isActive ? ACTIVE_COLOR : INACTIVE_COLOR}
            />

            {/* Label */}
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: BG_COLOR,
    paddingBottom: 24,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(74,144,226,0.15)',
    // Shadow glow on top edge
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 12,
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(74,144,226,0.5)',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 10,
    position: 'relative',
  },
  activeBar: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: theme.colors.primary,
    borderRadius: 1,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    fontSize: 9,
    color: INACTIVE_COLOR,
    marginTop: 4,
    letterSpacing: 1,
    fontWeight: '600',
  },
  labelActive: {
    color: ACTIVE_COLOR,
    textShadowColor: 'rgba(74,144,226,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});
