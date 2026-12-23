import { create } from 'zustand';
import { AGENTS, INITIAL_BRAIN_STATE, INITIAL_TASKS, ROOMS } from '../data/officeData';
import {
  INITIAL_NOTIFICATIONS,
  NavTab,
  NotificationItem,
  ToastItem,
  WORKSPACES,
} from '../services/liveEventsService';
import {
  AgentData,
  BrainState,
  ModelTier,
  RoomData,
  RoomId,
  SubAgentData,
  TaskItem,
} from '../types/office';

export const DEFAULT_CAMERA_POS: [number, number, number] = [28, 25.5, 28];
export const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 0.3, 0];
export const DEFAULT_CAMERA_ZOOM = 24;

interface CameraGoal {
  position?: [number, number, number];
  target?: [number, number, number];
  zoom?: number;
  zoomDelta?: number;
  nonce: number;
}

interface OfficeStore {
  rooms: RoomData[];
  agents: AgentData[];
  subAgents: SubAgentData[];
  brain: BrainState;
  tasks: TaskItem[];

  activeTab: NavTab;
  workspaceId: string;
  selectedRoomId: RoomId | null;
  hoveredRoomId: RoomId | null;
  selectedAgentId: string | null;
  highlightedModel: ModelTier | null;
  commandOpen: boolean;
  notificationsOpen: boolean;
  toasts: ToastItem[];
  notifications: NotificationItem[];

  cameraGoal: CameraGoal | null;
  resetCounter: number;

  setActiveTab: (tab: NavTab) => void;
  setWorkspace: (id: string) => void;
  setHoveredRoom: (roomId: RoomId | null) => void;
  selectRoom: (roomId: RoomId | null) => void;
  selectAgent: (agentId: string | null) => void;
  toggleModelHighlight: (model: ModelTier) => void;
  setCommandOpen: (open: boolean) => void;
  setNotificationsOpen: (open: boolean) => void;
  markAllNotificationsRead: () => void;
  pushToast: (toast: ToastItem) => void;
  dismissToast: (id: string) => void;

  focusRoomCamera: (roomId: RoomId) => void;
  adjustZoom: (delta: number) => void;
  resetCamera: () => void;
  clearCameraGoal: () => void;
  incrementBrainNotes: (delta: number) => void;

  // Step 5: Sub-agents & Tasks
  spawnSubAgents: (roomId: RoomId, tasks: string[]) => SubAgentData[];
  updateSubAgentProgress: (id: string, progress: number) => void;
  removeSubAgent: (id: string) => void;
  approveTask: (taskId: string) => void;
  reviewTask: (taskId: string) => void;
}

export const useOfficeStore = create<OfficeStore>((set, get) => ({
  rooms: ROOMS,
  agents: AGENTS,
  subAgents: [],
  brain: INITIAL_BRAIN_STATE,
  tasks: INITIAL_TASKS,

  activeTab: 'office',
  workspaceId: WORKSPACES[0].id,
  selectedRoomId: null,
  hoveredRoomId: null,
  selectedAgentId: null,
  highlightedModel: null,
  commandOpen: false,
  notificationsOpen: false,
  toasts: [],
  notifications: INITIAL_NOTIFICATIONS,

  cameraGoal: null,
  resetCounter: 0,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setWorkspace: (workspaceId) => set({ workspaceId }),
  setHoveredRoom: (roomId) => set({ hoveredRoomId: roomId }),

  selectRoom: (roomId) => {
    set({ selectedRoomId: roomId, selectedAgentId: null, activeTab: 'office' });
    if (roomId) {
      get().focusRoomCamera(roomId);
    }
  },

  selectAgent: (agentId) => set({ selectedAgentId: agentId }),

  toggleModelHighlight: (model) =>
    set((s) => ({
      highlightedModel: s.highlightedModel === model ? null : model,
    })),

  setCommandOpen: (commandOpen) => set({ commandOpen }),
  setNotificationsOpen: (notificationsOpen) => set({ notificationsOpen }),
  markAllNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, unread: false })),
    })),

  pushToast: (toast) =>
    set((s) => ({
      toasts: [toast, ...s.toasts].slice(0, 3),
    })),

  dismissToast: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),

  focusRoomCamera: (roomId) => {
    const room = get().rooms.find((r) => r.id === roomId);
    if (!room) return;
    const [rx, , rz] = room.position;
    // Offset camera target slightly left on screen (-1, +1) so room sits cleanly beside the left panel
    const offsetX = -1.65;
    const offsetZ = 1.65;
    set((s) => ({
      cameraGoal: {
        position: [rx + offsetX + 18, 16.5, rz + offsetZ + 18],
        target: [rx + offsetX, 0.85, rz + offsetZ],
        zoom: 52,
        nonce: s.resetCounter + Date.now(),
      },
    }));
  },

  adjustZoom: (zoomDelta) =>
    set((s) => ({
      cameraGoal: {
        zoomDelta,
        nonce: s.resetCounter + Date.now(),
      },
    })),

  resetCamera: () =>
    set((s) => ({
      selectedRoomId: null,
      selectedAgentId: null,
      resetCounter: s.resetCounter + 1,
      cameraGoal: {
        position: DEFAULT_CAMERA_POS,
        target: DEFAULT_CAMERA_TARGET,
        zoom: DEFAULT_CAMERA_ZOOM,
        nonce: s.resetCounter + Date.now(),
      },
    })),

  clearCameraGoal: () => set({ cameraGoal: null }),

  incrementBrainNotes: (delta) =>
    set((s) => ({
      brain: {
        ...s.brain,
        notesCount: s.brain.notesCount + delta,
      },
    })),

  spawnSubAgents: (roomId, taskLabels) => {
    const now = Date.now();
    const created: SubAgentData[] = taskLabels.slice(0, 3).map((task, idx) => ({
      id: `sub-${roomId}-${now}-${idx}`,
      roomId,
      name: `Clip-Bot ${idx + 1}`,
      task,
      progress: 4 + idx * 3,
      slotIndex: idx,
    }));

    set((s) => ({
      subAgents: [
        ...s.subAgents.filter((sa) => sa.roomId !== roomId),
        ...created,
      ],
    }));
    return created;
  },

  updateSubAgentProgress: (id, progress) =>
    set((s) => ({
      subAgents: s.subAgents.map((sa) =>
        sa.id === id ? { ...sa, progress: Math.min(100, progress) } : sa,
      ),
    })),

  removeSubAgent: (id) =>
    set((s) => ({
      subAgents: s.subAgents.filter((sa) => sa.id !== id),
    })),

  approveTask: (taskId) => {
    const target = get().tasks.find((t) => t.id === taskId);
    if (!target) return;
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, status: 'done', progress: 100, needsApproval: false, updatedAt: 'just now' }
          : t,
      ),
    }));
    get().incrementBrainNotes(1);
    get().pushToast({
      id: `approve-${Date.now()}`,
      title: `Approved: ${target.title}`,
      subtitle: 'Synced to The Brain',
      roomId: target.roomId,
      time: 'just now',
    });
  },

  reviewTask: (taskId) => {
    const target = get().tasks.find((t) => t.id === taskId);
    if (!target) return;
    set({
      activeTab: 'office',
      selectedRoomId: target.roomId,
      selectedAgentId: target.agentId,
    });
    get().focusRoomCamera(target.roomId);
  },
}));
