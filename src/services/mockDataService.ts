import { AGENTS, INITIAL_BRAIN_STATE, INITIAL_TASKS, ROOMS } from '../data/officeData';
import { AgentData, BrainState, RoomData, TaskItem } from '../types/office';

/**
 * Isolated mock data service layer.
 * Swap implementations inside this module with real REST/WebSocket/MCP calls later
 * without changing scene or UI components.
 */
export interface OfficeSnapshot {
  rooms: RoomData[];
  agents: AgentData[];
  brain: BrainState;
  tasks: TaskItem[];
}

export async function fetchOfficeSnapshot(): Promise<OfficeSnapshot> {
  return {
    rooms: ROOMS,
    agents: AGENTS,
    brain: INITIAL_BRAIN_STATE,
    tasks: INITIAL_TASKS,
  };
}

export function subscribeLiveMetrics(
  onNoteIncrement: (delta: number) => void,
): () => void {
  const timer = window.setInterval(() => {
    // Occasional gentle shared-memory note increment
    if (Math.random() > 0.55) {
      onNoteIncrement(1);
    }
  }, 5500);
  return () => window.clearInterval(timer);
}
