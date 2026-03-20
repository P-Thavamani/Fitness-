import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';
import { UserModel } from '../models/UserModel';

const UserContext = createContext({});

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkedUid, setCheckedUid] = useState(null); // Tracks which user's profile we have finished checking

  // We are "loading" the profile if the state says loading, OR if a user exists
  // but we haven't finished querying the database to set userProfile or confirm it doesn't exist.
  const isProfileLoading = loading || (!!user && user.uid !== checkedUid);

  useEffect(() => {
    // Wait until auth state is fully resolved before loading profile
    if (authLoading) return;

    if (user) {
      if (user.uid !== checkedUid) {
        loadUserProfile();
      }
    } else {
      setUserProfile(null);
      setCheckedUid(null);
      setLoading(false);
    }
  }, [user, authLoading, checkedUid]);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (userDoc.exists()) {
        const userData = UserModel.fromFirestore(userDoc);
        setUserProfile(userData);
      } else {
        setUserProfile(null);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      setUserProfile(null);
    } finally {
      setCheckedUid(user.uid);
      setLoading(false);
    }
  };

  const createUserProfile = async (profileData) => {
    try {
      // Calculate BMI and category
      const bmi = UserModel.calculateBmi(profileData.weight, profileData.height);
      const bmiCategory = UserModel.getBmiCategory(bmi);
      
      const newUser = new UserModel({
        uid: user.uid,
        ...profileData,
        bmi,
        bmiCategory,
      });

      await setDoc(doc(db, 'users', user.uid), newUser.toFirestore());
      setUserProfile(newUser);
      
      return { success: true };
    } catch (error) {
      console.error('Error creating user profile:', error);
      return { success: false, error: error.message };
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      if (!userProfile) return { success: false, error: 'No user profile found' };
      
      const updatedData = { ...updates, updatedAt: new Date() };
      
      // Recalculate BMI if weight or height changed
      if (updates.weight || updates.height) {
        const weight = updates.weight || userProfile.weight;
        const height = updates.height || userProfile.height;
        updatedData.bmi = UserModel.calculateBmi(weight, height);
        updatedData.bmiCategory = UserModel.getBmiCategory(updatedData.bmi);
      }

      return updateProfile(updatedData);
    } catch (error) {
      console.error('Error updating user profile:', error);
      return { success: false, error: error.message };
    }
  };

  const addXp = async (xpAmount) => {
    try {
      if (!userProfile) return { success: false, error: 'No user profile found' };
      
      let newXp = userProfile.currentXp + xpAmount;
      let newLevel = userProfile.level;
      let availableStatPoints = userProfile.availableStatPoints;
      let leveledUp = false;

      // Fix: recalculate xpToNextLevel for EACH new level, not using stale value
      let xpNeeded = UserModel.calculateXpForLevel(newLevel);
      while (newXp >= xpNeeded && newLevel < 100) {
        newXp -= xpNeeded;
        newLevel++;
        availableStatPoints += 2; // 2 stat points per level
        leveledUp = true;
        xpNeeded = UserModel.calculateXpForLevel(newLevel); // recalculate for next level
      }

      const updates = {
        currentXp: newXp,
        level: newLevel,
        availableStatPoints,
        xpToNextLevel: UserModel.calculateXpForLevel(newLevel),
        updatedAt: new Date(),
      };

      await updateDoc(doc(db, 'users', user.uid), updates);
      
      setUserProfile(prev => ({ ...prev, ...updates }));
      
      return { success: true, leveledUp, newLevel };
    } catch (error) {
      console.error('Error adding XP:', error);
      return { success: false, error: error.message };
    }
  };

  const updateStats = async (statUpdates) => {
    try {
      if (!userProfile) return { success: false, error: 'No user profile found' };
      const newStats = { ...userProfile.stats, ...statUpdates };
      const updates = { stats: newStats, updatedAt: new Date() };
      await updateDoc(doc(db, 'users', user.uid), updates);
      setUserProfile(prev => ({ ...prev, stats: newStats }));
      return { success: true };
    } catch (error) {
      console.error('Error updating stats:', error);
      return { success: false, error: error.message };
    }
  };

  const updateStreak = async (completed = true) => {
    try {
      if (!userProfile) return { success: false, error: 'No user profile found' };
      
      const today = new Date();
      const lastWorkout = userProfile.lastWorkoutDate;
      
      let newStreak = userProfile.currentStreak;
      let longestStreak = userProfile.longestStreak;
      
      if (completed) {
        // Check if this is consecutive day
        if (lastWorkout) {
          const daysDiff = Math.floor((today - lastWorkout) / (1000 * 60 * 60 * 24));
          if (daysDiff === 1) {
            newStreak++;
          } else if (daysDiff > 1) {
            newStreak = 1; // Reset streak
          }
        } else {
          newStreak = 1;
        }
        
        if (newStreak > longestStreak) {
          longestStreak = newStreak;
        }
      } else {
        // Missed workout - reset streak
        newStreak = 0;
      }

      const updates = {
        currentStreak: newStreak,
        longestStreak,
        lastWorkoutDate: completed ? today : userProfile.lastWorkoutDate,
        updatedAt: new Date(),
      };

      await updateDoc(doc(db, 'users', user.uid), updates);
      
      setUserProfile(prev => ({ ...prev, ...updates }));
      
      return { success: true, newStreak };
    } catch (error) {
      console.error('Error updating streak:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    userProfile,
    loading: isProfileLoading,
    createUserProfile,
    updateUserProfile,
    addXp,
    updateStats,
    updateStreak,
    refreshProfile: loadUserProfile,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};