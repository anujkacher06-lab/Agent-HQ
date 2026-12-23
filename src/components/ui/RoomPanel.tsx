import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronRight,
  Clock,
  Film,
  HardDrive,
  MessageSquare,
  Palette,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore';
import { RoomIcon } from './RoomIcon';
import { Sparkline } from './Sparkline';

type RoomTab = 'overview' | 'tasks' | 'calendar' | 'settings';

const ROOM_TABS: Array<{ id: RoomTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'settings', label: 'Settings' },
];

const CORE_TOOLS = [
  { name: 'Google Drive', icon: HardDrive, accent: '#38bdf8', desc: 'Docs & assets' },
  { name: 'CapCut', icon: Film, accent: '#a855f7', desc: 'Clip timelines' },
  { name: 'Canva', icon: Palette, accent: '#2dd4bf', desc: 'Brand templates' },
  { name: 'Slack', icon: MessageSquare, accent: '#f472b6', desc: 'Alerts & approvals' },
];

const STATUS_STYLE: Record<string, { dot: string; label: string; text: string }> = {
  running: { dot: '#4ade80', label: 'running', text: 'text-emerald-300' },
  waiting: { dot: '#facc15', label: 'waiting', text: 'text-amber-300' },
  idle: { dot: '#64748b', label: 'idle', text: 'text-slate-400' },
};

export function RoomPanel() {
  const selectedRoomId = useOfficeStore((s) => s.selectedRoomId);
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);
  const activeTab = useOfficeStore((s) => s.activeTab);
  const rooms = useOfficeStore((s) => s.rooms);
  const agents = useOfficeStore((s) => s.agents);
  const tasks = useOfficeStore((s) => s.tasks);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const resetCamera = useOfficeStore((s) => s.resetCamera);

  const [tab, setTab] = useState<RoomTab>('overview');
  const [autoDispatch, setAutoDispatch] = useState(true);
  const [approvalGate, setApprovalGate] = useState(true);
  const [brainSync, setBrainSync] = useState(true);
  const [defaultModel, setDefaultModel] = useState('Sonnet');

  const room = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  );

  const roomAgents = useMemo(
    () => (room ? agents.filter((a) => a.roomId === room.id) : []),
    [agents, room],
  );

  const roomTasks = useMemo(
    () => (room ? tasks.filter((t) => t.roomId === room.id) : []),
    [tasks, room],
  );

  const runningCount = useMemo(
    () => roomAgents.filter((a) => a.status === 'running').length,
    [roomAgents],
  );

  const mockSchedule = useMemo(
    () =>
      room
        ? [
            { time: '16:30', title: `${room.name} daily sync digest`, tag: 'Auto' },
            { time: '18:00', title: 'Write summary notes to The Brain', tag: 'Memory' },
            { time: 'Thu 09:00', title: 'Weekly review batch & approval gate', tag: 'Review' },
            { time: 'Fri 14:00', title: 'Performance retrospective export', tag: 'Report' },
          ]
        : [],
    [room],
  );

  return (
    <AnimatePresence>
      {room && activeTab === 'office' && (
        <motion.aside
          key={room.id}
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="fixed left-3 top-[68px] bottom-[62px] z-30 w-[372px] max-w-[calc(100vw-24px)] glass-panel flex flex-col overflow-hidden"
          style={{
            borderColor: `${room.color}40`,
          }}
        >
          {/* Header */}
          <div className="px-4 pt-3.5 pb-3 border-b border-white/10 shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15"
                  style={{
                    backgroundColor: `${room.color}26`,
                    boxShadow: `0 0 20px ${room.color}30`,
                  }}
                >
                  <RoomIcon
                    name={room.icon}
                    className="h-4 w-4"
                    style={{ color: room.emissive }}
                  />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-white truncate">
                      {room.name} Room
                    </h2>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
                  </div>
                  <p className="font-mono text-[10.5px] text-slate-400">
                    {roomAgents.length} agents · {runningCount} running · synced to Brain
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetCamera}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="Close panel (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-white/[0.04] p-1 border border-white/5">
              {ROOM_TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`relative py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="room-panel-tab"
                        className="absolute inset-0 rounded-lg bg-white/12 border border-white/15"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      />
                    )}
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4">
            {tab === 'overview' && (
              <>
                {/* 3 Stat Cards with Sparklines */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex flex-col gap-1">
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400">
                      Tasks today
                    </span>
                    <span className="font-mono text-lg font-semibold text-white leading-none">
                      {room.metrics.tasksToday}
                    </span>
                    <Sparkline data={room.metrics.tasksSparkline} color={room.emissive} />
                  </div>

                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex flex-col gap-1">
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400">
                      Running
                    </span>
                    <span className="font-mono text-lg font-semibold text-emerald-300 leading-none">
                      {runningCount}
                    </span>
                    <Sparkline data={room.metrics.runningSparkline} color="#4ade80" />
                  </div>

                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex flex-col gap-1">
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400 truncate">
                      Turnaround
                    </span>
                    <span className="font-mono text-lg font-semibold text-sky-200 leading-none">
                      {room.metrics.avgTurnaroundMin}
                      <span className="text-[10px] font-normal text-slate-400 ml-0.5">
                        m
                      </span>
                    </span>
                    <Sparkline data={room.metrics.turnaroundSparkline} color="#38bdf8" />
                  </div>
                </div>

                {/* Connected Tools */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Connected Tools
                    </span>
                    <span className="font-mono text-[10px] text-emerald-400">
                      MCP Ready
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {CORE_TOOLS.map((tool) => {
                      const ToolIcon = tool.icon;
                      const linked = room.tools.includes(tool.name);
                      return (
                        <div
                          key={tool.name}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border transition-colors ${
                            linked
                              ? 'bg-white/[0.05] border-white/15'
                              : 'bg-white/[0.02] border-white/5 opacity-65'
                          }`}
                        >
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10"
                            style={{ backgroundColor: `${tool.accent}20` }}
                          >
                            <ToolIcon className="h-3.5 w-3.5" style={{ color: tool.accent }} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-medium text-slate-100 truncate">
                                {tool.name}
                              </span>
                              <span
                                className="h-1.5 w-1.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: linked ? '#4ade80' : '#475569',
                                }}
                              />
                            </div>
                            <span className="text-[10px] text-slate-400 truncate block">
                              {tool.desc}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Skills with Progress Bars */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Skills
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      Avg confidence
                    </span>
                  </div>
                  <div className="space-y-2.5 rounded-xl bg-white/[0.03] border border-white/10 p-3">
                    {room.skills.map((skill) => (
                      <div key={skill.name} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-200">{skill.name}</span>
                          <span className="font-mono text-[10.5px] text-slate-300">
                            {skill.level}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${skill.level}%` }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{
                              background: `linear-gradient(90deg, ${room.color}, ${room.emissive})`,
                              boxShadow: `0 0 10px ${room.color}88`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Agent List */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Agents ({roomAgents.length})
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      Click to chat
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {roomAgents.map((agent) => {
                      const st = STATUS_STYLE[agent.status] ?? STATUS_STYLE.idle;
                      const isSelected = selectedAgentId === agent.id;
                      return (
                        <button
                          key={agent.id}
                          type="button"
                          onClick={() => selectAgent(agent.id)}
                          className={`w-full text-left flex items-center gap-2.5 p-2.5 rounded-xl border transition-all group ${
                            isSelected
                              ? 'bg-white/10 border-white/25'
                              : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
                          }`}
                        >
                          <div className="relative shrink-0">
                            <span
                              className="h-8 w-8 rounded-full border border-white/20 flex items-center justify-center text-xs font-semibold text-white"
                              style={{ backgroundColor: agent.avatarColor }}
                            >
                              {agent.name[0]}
                            </span>
                            <span
                              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#0a1226]"
                              style={{ backgroundColor: st.dot }}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-white">
                                {agent.name}
                              </span>
                              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                                {agent.model}
                              </span>
                              <span className={`font-mono text-[9.5px] ml-auto ${st.text}`}>
                                {st.label}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-slate-400 truncate mt-0.5">
                              {agent.taskLabel}
                            </p>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-slate-200 transition-colors shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {tab === 'tasks' && (
              <div className="space-y-2">
                {roomTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No tasks queued in {room.name}.
                  </p>
                ) : (
                  roomTasks.map((task) => {
                    const owner = roomAgents.find((a) => a.id === task.agentId);
                    return (
                      <div
                        key={task.id}
                        className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-medium text-white leading-snug">
                            {task.title}
                          </span>
                          <span
                            className={`shrink-0 font-mono text-[9.5px] px-1.5 py-0.5 rounded-full border ${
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
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${task.progress}%`,
                              backgroundColor:
                                task.status === 'done' ? '#64748b' : room.color,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                          <span>{owner?.name ?? 'Agent'}</span>
                          <span>
                            {task.progress}% · {task.updatedAt}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'calendar' && (
              <div className="space-y-2">
                {mockSchedule.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10"
                  >
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10"
                      style={{ backgroundColor: `${room.color}20` }}
                    >
                      <CalendarIcon className="h-3.5 w-3.5" style={{ color: room.emissive }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white">{item.title}</p>
                      <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {item.time}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300 text-[9px]">
                          {item.tag}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'settings' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" />
                    Automation Rules
                  </div>

                  {[
                    {
                      label: 'Auto-dispatch sub-agents',
                      desc: 'Spawn helpers in Sub-Agent Bay on batch prompts',
                      val: autoDispatch,
                      set: setAutoDispatch,
                    },
                    {
                      label: 'Approval gate',
                      desc: 'Require review before external publishes',
                      val: approvalGate,
                      set: setApprovalGate,
                    },
                    {
                      label: 'Sync notes to The Brain',
                      desc: 'Persist completed briefs in shared memory',
                      val: brainSync,
                      set: setBrainSync,
                    },
                  ].map((opt) => (
                    <div
                      key={opt.label}
                      className="flex items-center justify-between gap-3 pt-2 border-t border-white/5 first:border-t-0 first:pt-0"
                    >
                      <div>
                        <p className="text-[11.5px] font-medium text-slate-200">
                          {opt.label}
                        </p>
                        <p className="text-[10px] text-slate-400">{opt.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => opt.set(!opt.val)}
                        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                          opt.val ? 'bg-sky-500' : 'bg-white/15'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                            opt.val ? 'left-[18px]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    Default Model Routing
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['Opus', 'Sonnet', 'Haiku'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDefaultModel(m)}
                        className={`py-1.5 rounded-lg font-mono text-[11px] border transition-colors ${
                          defaultModel === m
                            ? 'bg-sky-500/20 text-white border-sky-400/45'
                            : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-slate-200'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-[11px] text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>All MCP tool connectors healthy</span>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
