import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { subscribeLiveToasts } from '../../services/liveEventsService';
import { useOfficeStore } from '../../store/useOfficeStore';
import { RoomIcon } from './RoomIcon';

export function ToastContainer() {
  const toasts = useOfficeStore((s) => s.toasts);
  const pushToast = useOfficeStore((s) => s.pushToast);
  const dismissToast = useOfficeStore((s) => s.dismissToast);
  const rooms = useOfficeStore((s) => s.rooms);
  const selectRoom = useOfficeStore((s) => s.selectRoom);
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);

  useEffect(() => {
    return subscribeLiveToasts((toast) => {
      pushToast(toast);
      window.setTimeout(() => {
        dismissToast(toast.id);
      }, 6500);
    });
  }, [pushToast, dismissToast]);

  return (
    <div
      className={`fixed top-[68px] z-30 flex flex-col gap-2 w-72 pointer-events-none transition-all duration-300 ${
        selectedAgentId ? 'right-[388px]' : 'right-3'
      }`}
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const room = rooms.find((r) => r.id === toast.roomId);
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="pointer-events-auto glass-panel !rounded-xl px-3 py-2.5 flex items-start gap-2.5 cursor-pointer hover:border-white/20 transition-colors"
              style={{
                borderLeft: `3px solid ${room?.color ?? '#38bdf8'}`,
              }}
              onClick={() => selectRoom(toast.roomId)}
            >
              <span
                className="mt-0.5 h-6 w-6 rounded-lg shrink-0 flex items-center justify-center border border-white/10"
                style={{ backgroundColor: `${room?.color ?? '#38bdf8'}24` }}
              >
                <RoomIcon
                  name={room?.icon ?? 'Sparkles'}
                  className="h-3.5 w-3.5"
                  style={{ color: room?.color ?? '#38bdf8' }}
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-white leading-snug">
                  {toast.title}
                </p>
                {toast.subtitle && (
                  <p className="font-mono text-[10px] text-slate-400 mt-0.5 truncate">
                    {toast.subtitle} · {toast.time}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dismissToast(toast.id);
                }}
                className="p-0.5 rounded text-slate-500 hover:text-slate-200 transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
