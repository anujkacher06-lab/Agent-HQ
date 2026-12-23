import { useOfficeStore } from '../store/useOfficeStore';
import { RoomId } from '../types/office';

const CLIP_TASKS = [
  'Edit Clip 1 · Hook cut',
  'Edit Clip 2 · Captions',
  'Edit Clip 3 · B-roll sync',
];

/**
 * Spawns 3 temporary sub-agents in the target room's Sub-Agent Bay.
 * Each progresses independently at slightly different speeds and disappears
 * smoothly once complete.
 */
export function dispatchClipSubAgents(roomId: RoomId): void {
  const store = useOfficeStore.getState();
  const created = store.spawnSubAgents(roomId, CLIP_TASKS);

  store.pushToast({
    id: `sub-start-${Date.now()}`,
    title: '3 sub-agents spawned in bay',
    subtitle: `Editing 3 clips in parallel (${roomId})`,
    roomId,
    time: 'just now',
  });

  // Ensure user can watch them clearly inside the room
  store.focusRoomCamera(roomId);

  let remaining = created.length;

  created.forEach((sub, idx) => {
    const tickMs = 340;
    const stepBase = 3.2 - idx * 0.45; // staggered completion (~10s to ~14s)
    let current = sub.progress;

    const timer = window.setInterval(() => {
      current = Math.min(100, current + stepBase + Math.random() * 1.8);
      useOfficeStore.getState().updateSubAgentProgress(sub.id, Math.round(current));

      if (current >= 100) {
        window.clearInterval(timer);
        // Brief pause at 100% so user sees completion before despawning
        window.setTimeout(() => {
          useOfficeStore.getState().removeSubAgent(sub.id);
          remaining -= 1;
          if (remaining === 0) {
            const s = useOfficeStore.getState();
            s.incrementBrainNotes(3);
            s.pushToast({
              id: `sub-done-${Date.now()}`,
              title: 'All 3 clips finished & saved',
              subtitle: 'Sub-agents cleared from bay',
              roomId,
              time: 'just now',
            });
          }
        }, 1200);
      }
    }, tickMs);
  });
}
