import * as Notifications from 'expo-notifications';

export async function cancelFocusNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function schedulePhaseEndNotification(
  secondsFromNow: number,
  title: string,
  body: string,
): Promise<string | null> {
  await cancelFocusNotifications();
  if (secondsFromNow < 1) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, Math.floor(secondsFromNow)),
      channelId: 'alarm',
    },
  });
  return id;
}
