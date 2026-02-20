import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export class NotificationService {
    /**
     * Request notification permissions
     */
    static async requestPermissions() {
        if (!Device.isDevice) {
            console.warn('Notifications only work on physical devices');
            return false;
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.warn('Failed to get push notification permissions');
            return false;
        }

        // Configure Android notification channel
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#00d4ff',
            });
        }

        return true;
    }

    /**
     * Schedule daily workout reminder
     */
    static async scheduleDailyWorkoutReminder(hour = 9, minute = 0) {
        try {
            // Cancel existing daily reminders
            await this.cancelNotificationsByTag('daily_reminder');

            // Schedule new daily reminder
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: 'SYSTEM NOTIFICATION',
                    body: 'Daily quest available. Complete your workout to gain XP and maintain your streak.',
                    data: { type: 'daily_reminder' },
                    sound: true,
                },
                trigger: {
                    hour,
                    minute,
                    repeats: true,
                },
            });

            console.log('Daily workout reminder scheduled');
            return true;
        } catch (error) {
            console.error('Error scheduling daily reminder:', error);
            return false;
        }
    }

    /**
     * Send missed workout warning
     */
    static async sendMissedWorkoutWarning() {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: '⚠️ SYSTEM WARNING',
                    body: 'DAILY QUEST MISSED. Your streak has been reset. Complete today\'s workout to resume progression.',
                    data: { type: 'missed_workout' },
                    sound: true,
                    priority: Notifications.AndroidNotificationPriority.HIGH,
                },
                trigger: null, // Send immediately
            });

            console.log('Missed workout warning sent');
            return true;
        } catch (error) {
            console.error('Error sending missed workout warning:', error);
            return false;
        }
    }

    /**
     * Send level-up notification
     */
    static async sendLevelUpNotification(newLevel) {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: '🎉 LEVEL UP!',
                    body: `Congratulations! You've reached LEVEL ${newLevel}. +2 Stat Points awarded.`,
                    data: { type: 'level_up', level: newLevel },
                    sound: true,
                    priority: Notifications.AndroidNotificationPriority.HIGH,
                },
                trigger: null, // Send immediately
            });

            console.log(`Level up notification sent for level ${newLevel}`);
            return true;
        } catch (error) {
            console.error('Error sending level up notification:', error);
            return false;
        }
    }

    /**
     * Send weekly summary notification
     */
    static async sendWeeklySummary(stats) {
        try {
            const { workoutsCompleted, totalXp, currentLevel, currentStreak } = stats;

            await Notifications.scheduleNotificationAsync({
                content: {
                    title: 'WEEKLY SYSTEM REPORT',
                    body: `Workouts: ${workoutsCompleted} | XP Gained: ${totalXp} | Level: ${currentLevel} | Streak: ${currentStreak} days`,
                    data: { type: 'weekly_summary', stats },
                    sound: true,
                },
                trigger: null,
            });

            console.log('Weekly summary sent');
            return true;
        } catch (error) {
            console.error('Error sending weekly summary:', error);
            return false;
        }
    }

    /**
     * Schedule weekly summary (every Sunday at 8 PM)
     */
    static async scheduleWeeklySummary() {
        try {
            await this.cancelNotificationsByTag('weekly_summary');

            await Notifications.scheduleNotificationAsync({
                content: {
                    title: 'WEEKLY SYSTEM REPORT',
                    body: 'Check your progress for this week.',
                    data: { type: 'weekly_summary' },
                    sound: true,
                },
                trigger: {
                    weekday: 1, // Sunday
                    hour: 20,
                    minute: 0,
                    repeats: true,
                },
            });

            console.log('Weekly summary scheduled');
            return true;
        } catch (error) {
            console.error('Error scheduling weekly summary:', error);
            return false;
        }
    }

    /**
     * Cancel all scheduled notifications
     */
    static async cancelAllNotifications() {
        try {
            await Notifications.cancelAllScheduledNotificationsAsync();
            console.log('All notifications cancelled');
            return true;
        } catch (error) {
            console.error('Error cancelling notifications:', error);
            return false;
        }
    }

    /**
     * Cancel notifications by tag/type
     */
    static async cancelNotificationsByTag(tag) {
        try {
            const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();

            for (const notification of scheduledNotifications) {
                if (notification.content.data?.type === tag) {
                    await Notifications.cancelScheduledNotificationAsync(notification.identifier);
                }
            }

            console.log(`Notifications with tag ${tag} cancelled`);
            return true;
        } catch (error) {
            console.error('Error cancelling notifications by tag:', error);
            return false;
        }
    }

    /**
     * Get notification response listener
     */
    static addNotificationResponseListener(callback) {
        return Notifications.addNotificationResponseReceivedListener(callback);
    }

    /**
     * Get notification received listener
     */
    static addNotificationReceivedListener(callback) {
        return Notifications.addNotificationReceivedListener(callback);
    }

    /**
     * Initialize notification service
     * Call this when app starts
     */
    static async initialize() {
        try {
            const hasPermission = await this.requestPermissions();

            if (hasPermission) {
                // Schedule default notifications
                await this.scheduleDailyWorkoutReminder(9, 0); // 9 AM daily reminder
                await this.scheduleWeeklySummary();

                console.log('Notification service initialized');
                return true;
            }

            return false;
        } catch (error) {
            console.error('Error initializing notification service:', error);
            return false;
        }
    }
}
