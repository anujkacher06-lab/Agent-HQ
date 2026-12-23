import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, Layers, Sparkles, X } from 'lucide-react';
import { dispatchClipSubAgents } from '../../services/subAgentService';
import { useOfficeStore } from '../../store/useOfficeStore';
import { TaskStatus } from '../../types/office';
import { ProgressRing } from './ProgressRing';
import { RoomIcon } from './RoomIcon';

type FilterKey = 'all' | TaskStatus;

const FILTERS: Array<{ id: FilterKey; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'running', label: 'Running' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'done', label: 'Done' },
];

export function TaskBoardPanel() {
  const activeTab = useOfficeStore((s) => s.activeTab);
  const setActiveTab = useOfficeStore((s) => s.setActiveTab);
  const tasks = useOfficeStore((s) => s.tasks);
  const rooms = useOfficeStore((s) => s.rooms);
  const agents = useOfficeStore((s) => s.agents);
  const subAgents = useOfficeStore((s) => s.subAgents);
  const approveTask = useOfficeStore((s) => s.approveTask);
  const reviewTask = useOfficeStore((s) => s.reviewTask);

  const [filter, setFilter] = useState<FilterKey>('all');

  const counts = useMemo(() => {
    return {
      all: tasks.length,
      running: tasks.filter((t) => t.status === 'running').length,
      waiting: tasks.filter((t) => t.status === 'waiting').length,
      done: tasks.filter((t) => t.status === 'done').length,
    };
  }, [tasks]);

  const filteredTasks = useMemo(
    () => (filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)),
    [tasks, filter],
  );

  return (
    <AnimatePresence>
      {activeTab === 'tasks' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-30 pt-[72px] pb-[68px] px-4 flex justify-center pointer-events-none"
        >
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="pointer-events-auto w-full max-w-4xl h-full glass-panel flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/35">
                  <Layers className="h-4 w-4 text-sky-300" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">Task Board</h2>
                  <p className="font-mono text-[10.5px] text-slate-400">
                    {counts.running} running · {counts.waiting} waiting on you · {counts.done} done
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('office');
                    dispatchClipSubAgents('creative');
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/35 px-3 py-1.5 font-mono text-[11px] text-purple-200 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Run &ldquo;Edit 3 clips&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('office')}
                  className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                  title="Back to Office"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Filter bar */}
            <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between gap-3 shrink-0 flex-wrap">
              <div className="flex items-center gap-1 rounded-xl bg-white/[0.04] p-1 border border-white/5">
                {FILTERS.map((f) => {
                  const active = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="task-board-filter"
                          className="absolute inset-0 rounded-lg bg-white/12 border border-white/15"
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        />
                      )}
                      <span className="relative">{f.label}</span>
                      <span className="relative font-mono text-[10px] text-slate-400">
                        {counts[f.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {subAgents.length > 0 && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 font-mono text-[10.5px] text-purple-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                  <span>{subAgents.length} sub-agents active in bay</span>
                </div>
              )}
            </div>

            {/* Task cards grid */}
            <div className="flex-1 overflow-y-auto thin-scroll p-5 grid grid-cols-1 md:grid-cols-2 gap-3 content-start">
              {filteredTasks.map((task) => {
                const room = rooms.find((r) => r.id === task.roomId);
                const agent = agents.find((a) => a.id === task.agentId);
                const ringColor =
                  task.status === 'done'
                    ? '#4ade80'
                    : task.status === 'waiting'
                      ? '#facc15'
                      : room?.emissive ?? '#38bdf8';

                return (
                  <motion.div
                    layout
                    key={task.id}
                    className={`rounded-2xl border p-3.5 flex flex-col gap-3 transition-colors ${
                      task.status === 'waiting'
                        ? 'bg-amber-500/[0.06] border-amber-400/30'
                        : 'bg-white/[0.04] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ProgressRing progress={task.progress} color={ringColor} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[9.5px] border border-white/10"
                            style={{
                              backgroundColor: `${room?.color ?? '#38bdf8'}22`,
                              color: room?.emissive ?? '#7dd3fc',
                            }}
                          >
                            <RoomIcon name={room?.icon ?? 'Sparkles'} className="h-2.5 w-2.5" />
                            {room?.name}
                          </span>
                          <span
                            className={`font-mono text-[9.5px] px-1.5 py-0.5 rounded-md border ${
                              task.status === 'running'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
                                : task.status === 'waiting'
                                  ? 'bg-amber-500/15 text-amber-300 border-amber-400/25'
                                  : 'bg-slate-500/15 text-slate-300 border-white/10'
                            }`}
                          >
                            {task.status}
                          </span>
                        </div>
                        <h3 className="text-[13px] font-semibold text-white truncate">
                          {task.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                      <div className="flex items-center gap-2 min-w-0">
                        {agent && (
                          <>
                            <span
                              className="h-5 w-5 rounded-full border border-white/20 flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                              style={{ backgroundColor: agent.avatarColor }}
                            >
                              {agent.name[0]}
                            </span>
                            <span className="text-[11px] text-slate-300 truncate">
                              {agent.name}
                            </span>
                            <span className="font-mono text-[9px] px-1 py-0.5 rounded bg-white/10 text-slate-400">
                              {agent.model}
                            </span>
                          </>
                        )}
                      </div>

                      {task.status === 'waiting' ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => reviewTask(task.id)}
                            className="flex items-center gap-1 rounded-lg bg-white/[0.08] hover:bg-white/15 border border-white/15 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors"
                          >
                            <Eye className="h-3 w-3" />
                            Review
                          </button>
                          <button
                            type="button"
                            onClick={() => approveTask(task.id)}
                            className="flex items-center gap-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition-colors"
                          >
                            <Check className="h-3 w-3" />
                            Approve
                          </button>
                        </div>
                      ) : (
                        <span className="font-mono text-[10px] text-slate-500 shrink-0">
                          {task.updatedAt}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {filteredTasks.length === 0 && (
                <div className="col-span-full py-12 text-center text-xs text-slate-400">
                  No tasks match the selected filter.
                </div>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
