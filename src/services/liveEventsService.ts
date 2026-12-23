import { useOfficeStore } from '../store/useOfficeStore';
import { RoomId } from '../types/office';

export type NavTab = 'office' | 'tasks' | 'calendar' | 'brain';

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  roomId: RoomId;
  time: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  roomId: RoomId;
  time: string;
  unread: boolean;
}

export const WORKSPACES = [
  { id: 'creator-hq', name: 'Creator Studio HQ', badge: 'PRO' },
  { id: 'saas-ops', name: 'SaaS Growth Ops', badge: 'TEAM' },
  { id: 'agency-lab', name: 'Client Agency Lab', badge: 'LAB' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: '5 hooks drafted for Thursday',
    detail: 'Quill finished hook variations A–E in Scripts.',
    roomId: 'scripts',
    time: '1m ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Sponsor rate reply ready',
    detail: 'Courier is waiting for your approval in Inbox.',
    roomId: 'inbox',
    time: '6m ago',
    unread: true,
  },
  {
    id: 'n-3',
    title: '14 citations verified',
    detail: 'Iris completed source verification for Q4 brief.',
    roomId: 'research',
    time: '12m ago',
    unread: false,
  },
  {
    id: 'n-4',
    title: 'MCP router v2 at 84%',
    detail: 'Byte opened PR #415 with passing unit tests.',
    roomId: 'dev',
    time: '18m ago',
    unread: false,
  },
];

const SIMULATED_TOAST_QUEUE: Array<Omit<ToastItem, 'id' | 'time'>> = [
  {
    title: '5 hooks drafted for Thursday',
    subtitle: 'Quill · Scripts room',
    roomId: 'scripts',
  },
  {
    title: 'Thumbnail A/B renders ready',
    subtitle: 'Prism · Creative room',
    roomId: 'creative',
  },
  {
    title: '18 community replies drafted',
    subtitle: 'Spark · Social room',
    roomId: 'social',
  },
  {
    title: '30s retention anomaly flagged',
    subtitle: 'Delta · Analytics room',
    roomId: 'analytics',
  },
  {
    title: 'Holiday bundle copy updated',
    subtitle: 'Mint · Shop room',
    roomId: 'shop',
  },
  {
    title: '24 priority emails triaged',
    subtitle: 'Relay · Inbox room',
    roomId: 'inbox',
  },
  {
    title: 'Q4 benchmark digest saved to Brain',
    subtitle: 'Nova · Research room',
    roomId: 'research',
  },
];

export function subscribeLiveToasts(onToast: (toast: ToastItem) => void): () => void {
  let cursor = 0;

  // Fire the flagship example toast quickly on load
  const initialTimer = window.setTimeout(() => {
    const first = SIMULATED_TOAST_QUEUE[cursor++ % SIMULATED_TOAST_QUEUE.length];
    onToast({
      ...first,
      id: `toast-${Date.now()}`,
      time: 'just now',
    });
  }, 1100);

  // Subsequent gentle live updates
  const interval = window.setInterval(() => {
    const next = SIMULATED_TOAST_QUEUE[cursor++ % SIMULATED_TOAST_QUEUE.length];
    onToast({
      ...next,
      id: `toast-${Date.now()}`,
      time: 'just now',
    });
    // Keep Brain notes count subtly ticking up alongside events
    if (cursor % 2 === 0) {
      useOfficeStore.getState().incrementBrainNotes(1);
    }
  }, 14000);

  return () => {
    window.clearTimeout(initialTimer);
    window.clearInterval(interval);
  };
}
