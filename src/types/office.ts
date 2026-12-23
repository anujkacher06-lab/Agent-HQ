export type RoomId =
  | 'research'
  | 'scripts'
  | 'social'
  | 'creative'
  | 'analytics'
  | 'shop'
  | 'dev'
  | 'inbox';

export type ModelTier = 'Opus' | 'Sonnet' | 'Haiku';

export type AgentStatus = 'running' | 'idle' | 'waiting';

export type TaskStatus = 'running' | 'waiting' | 'done';

export type DecorVariant =
  | 'research-board'
  | 'scripts-board'
  | 'social-grid'
  | 'creative-canvas'
  | 'analytics-charts'
  | 'shop-shelves'
  | 'dev-rack'
  | 'inbox-mail';

export interface AgentSkill {
  name: string;
  level: number; // 0..100
}

export interface AgentData {
  id: string;
  roomId: RoomId;
  name: string;
  role: string;
  model: ModelTier;
  status: AgentStatus;
  taskLabel: string;
  avatarColor: string;
  hairColor: string;
  skinColor: string;
  hasHeadset?: boolean;
  /** Slot index for desk placement inside the room (0..4) */
  deskIndex: number;
  /** Optional unique typing phase offset */
  phaseOffset: number;
}

export interface SubAgentData {
  id: string;
  roomId: RoomId;
  name: string;
  task: string;
  progress: number; // 0..100
  slotIndex: number; // 0..2
}

export interface RoomData {
  id: RoomId;
  name: string;
  icon: string; // lucide icon key
  color: string;
  accentSoft: string;
  emissive: string;
  /** Angle in degrees in XZ plane (0 = +X, 90 = +Z) */
  angleDeg: number;
  /** World-space center position computed from radius & angle */
  position: [number, number, number];
  /** Wall decor theme */
  decor: DecorVariant;
  /** Tools connected to this room (used in Step 3) */
  tools: string[];
  /** Room-level skills (used in Step 3) */
  skills: AgentSkill[];
  /** Metrics summary (used in Step 3) */
  metrics: {
    tasksToday: number;
    tasksSparkline: number[];
    runningSparkline: number[];
    avgTurnaroundMin: number;
    turnaroundSparkline: number[];
  };
}

export interface BrainState {
  notesCount: number;
  label: string;
  sharedMemoryStatus: string;
}

export interface TaskItem {
  id: string;
  title: string;
  roomId: RoomId;
  agentId: string;
  status: TaskStatus;
  progress: number; // 0..100
  updatedAt: string;
  needsApproval?: boolean;
}
