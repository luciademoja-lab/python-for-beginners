/** One message in a reader ↔ coach thread, and how to date-stamp it. */

export interface Message {
  id: number;
  fromAdmin: boolean;
  body: string;
  readAt: string | null;
  createdAt: string;
}

/**
 * Local date and time. Booking times are shown in Rome as well because the
 * coach has to be there — a message doesn't, so this one is purely local.
 */
export const formatSent = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};
