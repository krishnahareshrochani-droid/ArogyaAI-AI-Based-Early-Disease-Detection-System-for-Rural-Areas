/**
 * Local notifications (scheduled, no internet required).
 * Powers follow-up screening, medication, vaccination and check-up reminders.
 * Uses @notifee/react-native or expo-notifications style API; implemented
 * against a generic local-notifications module interface.
 */
import * as Notifications from 'expo-notifications';

export async function requestNotificationPermission() {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule a local reminder. `trigger` is a Date (one-shot) or a repeat spec.
 */
export async function scheduleReminder({ title, body, trigger, identifier }) {
  return Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body, sound: true },
    trigger: trigger || null, // null = immediate
  });
}

export async function scheduleDailyReminder({ title, body, hour, minute, identifier }) {
  return Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body },
    trigger: { hour, minute, repeats: true },
  });
}

export async function cancelReminder(identifier) {
  return Notifications.cancelScheduledNotificationAsync(identifier);
}

export async function cancelAll() {
  return Notifications.cancelAllScheduledNotificationsAsync();
}

// Convenience builders for the app's reminder types.
export function followUpReminder(disease, days = 30) {
  const when = new Date(Date.now() + days * 86400000);
  return scheduleReminder({
    identifier: `followup_${disease}_${when.getTime()}`,title: 'ArogyaAI Follow-up',body: `Time for your ${disease} re-check.`, trigger: when,
  });
}
