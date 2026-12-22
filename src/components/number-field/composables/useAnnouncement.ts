import type { Ref } from 'vue';
import { nextTick, ref } from 'vue';

/** The message of a live region and the way to change it. */
export interface Announcement {
  announce: (message: string) => Promise<void>;
  announcement: Readonly<Ref<string>>;
}

/**
 * Keeps the latest message for assistive technology, to be shown in a live region.
 */
export function useAnnouncement(): Announcement {
  const announcement = ref('');

  /**
   * Hands over a message, also when it is the same as the last. An empty one takes it back.
   */
  async function announce(message: string): Promise<void> {
    if (announcement.value === message) {
      announcement.value = '';
      await nextTick();
    }
    announcement.value = message;
  }

  return { announce, announcement };
}
