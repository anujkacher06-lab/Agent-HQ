import { AnimatePresence, motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Cpu, Database, FileText, X } from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore';
import { RoomIcon } from './RoomIcon';

const WEEK_SCHEDULE = [
  { day: 'Mon', items: [{ title: 'Q4 research crawl', room: 'research', time: '09:00' }, { title: 'Inbox triage digest', room: 'inbox', time: '14:00' }] },
  { day: 'Tue', items: [{ title: 'Hook brainstorming', room: 'scripts', time: '10:30' }, { title: 'API router QA pass', room: 'dev', time: '16:00' }] },
  { day: 'Wed', items: [{ title: 'B-roll rough cuts', room: 'creative', time: '11:00' }, { title: 'Bundle pricing test', room: 'shop', time: '15:30' }] },
  { day: 'Thu', items: [{ title: '5 hooks final lock', room: 'scripts', time: '09:00' }, { title: 'Launch thread drop', room: 'social', time: '17:00' }] },
  { day: 'Fri', items: [{ title: 'Retention cohort audit', room: 'analytics', time: '13:00' }, { title: 'Brain memory rollup', room: 'research', time: '18:00' }] },
];

export function SecondaryTabOverlays() {
  const activeTab = useOfficeStore((s) => s.activeTab);
  const setActiveTab = useOfficeStore((s) => s.setActiveTab);
  const rooms = useOfficeStore((s) => s.rooms);
  const brain = useOfficeStore((s) => s.brain);
  const selectRoom = useOfficeStore((s) => s.selectRoom);

  return (
    <AnimatePresence>
      {activeTab === 'calendar' && (
        <motion.div
          key="calendar-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-30 pt-[72px] pb-[68px] px-4 flex justify-center pointer-events-none"
        >
          <motion.section
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="pointer-events-auto w-full max-w-4xl max-h-full glass-panel flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/35">
                  <CalendarIcon className="h-4 w-4 text-sky-300" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">Weekly Schedule</h2>
                  <p className="font-mono text-[10.5px] text-slate-400">
                    Autonomous runs &amp; review gates across all 8 rooms
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('office')}
                className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 overflow-y-auto thin-scroll">
              {WEEK_SCHEDULE.map((col) => (
                <div
                  key={col.day}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-slate-200">
                      {col.day}
                    </span>
                    {col.day === 'Thu' && (
                      <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-400/30">
                        DROP
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {col.items.map((ev, i) => {
                      const room = rooms.find((r) => r.id === ev.room);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => room && selectRoom(room.id)}
                          className="w-full text-left rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 p-2.5 transition-colors"
                          style={{ borderLeft: `3px solid ${room?.color ?? '#38bdf8'}` }}
                        >
                          <p className="text-[11.5px] font-medium text-white leading-snug">
                            {ev.title}
                          </p>
                          <div className="mt-1 flex items-center gap-1 font-mono text-[9.5px] text-slate-400">
                            <Clock className="h-2.5 w-2.5" />
                            {ev.time}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        </motion.div>
      )}

      {activeTab === 'brain' && (
        <motion.div
          key="brain-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-30 pt-[72px] pb-[68px] px-4 flex justify-center pointer-events-none"
        >
          <motion.section
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="pointer-events-auto w-full max-w-3xl max-h-full glass-panel flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/35 shadow-[0_0_20px_rgba(56,189,248,0.25)]">
                  <Cpu className="h-4 w-4 text-sky-300" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">The Brain · Shared Memory</h2>
                  <p className="font-mono text-[10.5px] text-sky-300">
                    {brain.notesCount.toLocaleString()} indexed notes · live vector sync
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('office')}
                className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto thin-scroll">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <Database className="h-4 w-4 text-sky-400 mb-1.5" />
                  <p className="font-mono text-xl font-semibold text-white">
                    {brain.notesCount.toLocaleString()}
                  </p>
                  <p className="font-mono text-[10px] text-slate-400">Total memory notes</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <FileText className="h-4 w-4 text-purple-400 mb-1.5" />
                  <p className="font-mono text-xl font-semibold text-white">8 / 8</p>
                  <p className="font-mono text-[10px] text-slate-400">Rooms synced live</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <Cpu className="h-4 w-4 text-emerald-400 mb-1.5" />
                  <p className="font-mono text-xl font-semibold text-emerald-300">12ms</p>
                  <p className="font-mono text-[10px] text-slate-400">Avg retrieval latency</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Notes by Room
                </span>
                {rooms.map((r, i) => {
                  const pct = [88, 76, 69, 64, 52, 43, 81, 58][i] ?? 50;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => selectRoom(r.id)}
                      className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors text-left"
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10"
                        style={{ backgroundColor: `${r.color}24` }}
                      >
                        <RoomIcon name={r.icon} className="h-3.5 w-3.5" style={{ color: r.emissive }} />
                      </span>
                      <span className="w-20 text-xs text-slate-200">{r.name}</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: r.color }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 w-12 text-right">
                        {Math.round((brain.notesCount * pct) / 530)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
