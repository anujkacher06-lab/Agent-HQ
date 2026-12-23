import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore';
import { RoomIcon } from './RoomIcon';

export function CommandPalette() {
  const open = useOfficeStore((s) => s.commandOpen);
  const setOpen = useOfficeStore((s) => s.setCommandOpen);
  const rooms = useOfficeStore((s) => s.rooms);
  const agents = useOfficeStore((s) => s.agents);
  const selectRoom = useOfficeStore((s) => s.selectRoom);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useOfficeStore.getState().commandOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  const matchingRooms = useMemo(
    () =>
      rooms.filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.tools.some((t) => t.toLowerCase().includes(q)),
      ),
    [rooms, q],
  );

  const matchingAgents = useMemo(
    () =>
      agents
        .filter(
          (a) =>
            !q ||
            a.name.toLowerCase().includes(q) ||
            a.role.toLowerCase().includes(q) ||
            a.model.toLowerCase().includes(q) ||
            a.taskLabel.toLowerCase().includes(q),
        )
        .slice(0, 6),
    [agents, q],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-[#020612]/65 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg glass-panel overflow-hidden"
          >
            {/* Input row */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Search className="h-4 w-4 text-sky-400 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask any agent, jump to a room, or search models..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-2 max-h-[55vh] overflow-y-auto space-y-3">
              {/* Agents */}
              {matchingAgents.length > 0 && (
                <div>
                  <div className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Agents
                  </div>
                  <div className="space-y-0.5">
                    {matchingAgents.map((agent) => {
                      const room = rooms.find((r) => r.id === agent.roomId);
                      return (
                        <button
                          key={agent.id}
                          type="button"
                          onClick={() => {
                            selectRoom(agent.roomId);
                            selectAgent(agent.id);
                            setOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-white/8 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-6 w-6 rounded-full shrink-0 border border-white/20 flex items-center justify-center text-[10px] font-semibold text-white"
                              style={{ backgroundColor: agent.avatarColor }}
                            >
                              {agent.name[0]}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-white">
                                  {agent.name}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                  {agent.role}
                                </span>
                                <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                                  {agent.model}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">
                                {room?.name} · {agent.taskLabel}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Rooms */}
              {matchingRooms.length > 0 && (
                <div>
                  <div className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Rooms
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {matchingRooms.map((room) => (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() => {
                          selectRoom(room.id);
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-white/8 transition-colors text-left"
                      >
                        <span
                          className="h-6 w-6 rounded-lg flex items-center justify-center border border-white/10 shrink-0"
                          style={{ backgroundColor: `${room.color}24` }}
                        >
                          <RoomIcon
                            name={room.icon}
                            className="h-3.5 w-3.5"
                            style={{ color: room.color }}
                          />
                        </span>
                        <span className="text-xs font-medium text-slate-200 truncate">
                          {room.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingAgents.length === 0 && matchingRooms.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">
                  No agents or rooms match "{query}"
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
