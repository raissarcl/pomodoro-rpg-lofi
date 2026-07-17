import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch {
  // Native module may be unavailable in some contexts; ignore.
}

/** Request permissions early; scheduling happens in the session flow. */
export async function setupNotifications(): Promise<void> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('focus', {
        name: 'Foco e pausas',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D4A017',
      });
      await Notifications.setNotificationChannelAsync('alarm', {
        name: 'Alarme de fim',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500, 250, 800],
        lightColor: '#E85A4F',
        sound: 'default',
      });
    }

    await Notifications.requestPermissionsAsync();
  } catch {
    // Permission / channel failures must not crash boot.
  }
}
