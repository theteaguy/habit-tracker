import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestAndSchedule() {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;

    await Notifications.cancelAllScheduledNotificationsAsync();

    // Morning nudge
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Good morning! 🌅',
        body: "Time to knock out your habits for today.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 9,
        minute: 0,
      },
    });

    // Evening check-in
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Evening check-in 🌙',
        body: "Have you completed your habits today? Don't break the streak!",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 20,
        minute: 0,
      },
    });
  } catch {}
}
