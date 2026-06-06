import { Platform } from 'react-native';
import { ROUTINE_BLOCKS } from '../data/routineBlocks';
import { getSetting, setSetting } from '../db/database';

let NotificationsModule: typeof import('expo-notifications') | null = null;

async function getNotifications() {
  if (!NotificationsModule) {
    NotificationsModule = await import('expo-notifications');
  }
  return NotificationsModule;
}

function isExpoGo(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    (globalThis as any).expo?.modules?.ExpoGo !== undefined
  );
}

export async function requestPermissions(): Promise<boolean> {
  try {
    if (isExpoGo()) {
      console.log('Skipping notifications in Expo Go');
      return false;
    }

    const Notifications = await getNotifications();
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permission not granted');
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('routine-blocks', {
        name: 'Routine Block Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 100, 50, 100],
      });
    }

    return true;
  } catch (error) {
    console.error('Failed to request notification permissions:', error);
    return false;
  }
}

export async function scheduleAllNotifications(): Promise<void> {
  try {
    if (isExpoGo()) {
      return;
    }

    const alreadyScheduled = await getSetting('notifications_scheduled');
    if (alreadyScheduled === 'true') {
      return;
    }

    const permitted = await requestPermissions();
    if (!permitted) return;

    const Notifications = await getNotifications();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const now = new Date();

    for (const block of ROUTINE_BLOCKS) {
      const [hours, minutes] = block.startTime.split(':').map(Number);
      const blockDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        0,
      );

      if (blockDate <= now) {
        blockDate.setDate(blockDate.getDate() + 1);
      }

      const firstSentence = block.detail.split('.')[0] + '.';

      await Notifications.scheduleNotificationAsync({
        content: {
          title: block.title,
          body: firstSentence,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: blockDate.getHours(),
          minute: blockDate.getMinutes(),
        },
        identifier: block.id,
      });
    }

    await setSetting('notifications_scheduled', 'true');
  } catch (error) {
    console.error('Failed to schedule notifications:', error);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  try {
    if (isExpoGo()) return;

    const Notifications = await getNotifications();
    await Notifications.cancelAllScheduledNotificationsAsync();
    await setSetting('notifications_scheduled', 'false');
  } catch (error) {
    console.error('Failed to cancel notifications:', error);
  }
}
