import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Cpu,
  Layers,
  ListTodo,
  Orbit,
  Search,
} from 'lucide-react';
import { NavTab, WORKSPACES } from '../../services/liveEventsService';
import { useOfficeStore } from '../../store/useOfficeStore';
import { RoomIcon } from './RoomIcon';

const TABS: Array<{ id: NavTab; label: string; icon: typeof Layers }> = [
  { id: 'office', label: 'Office', icon: Layers },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'brain', label: 'Brain', icon: Cpu },
];

export function TopBar() {
  const activeTab = useOfficeStore((s) => s.activeTab);
  const setActiveTab = useOfficeStore((s) => s.setActiveTab);
  const workspaceId = useOfficeStore((s) => s.workspaceId);
  const setWorkspace = useOfficeStore((s) => s.setWorkspace);
  const agents = useOfficeStore((s) => s.agents);
  const rooms = useOfficeStore((s) => s.rooms);
  const setCommandOpen = useOfficeStore((s) => s.setCommandOpen);
  const notifications = useOfficeStore((s) => s.notifications);
  const notificationsOpen = useOfficeStore((s) => s.notificationsOpen);
  const setNotificationsOpen = useOfficeStore((s) => s.setNotificationsOpen);
  const markAllNotificationsRead = useOfficeStore((s) => s.markAllNotificationsRead);
  const selectRoom = useOfficeStore((s) => s.selectRoom);

  const [wsOpen, setWsOpen] = useState(false);
  const wsBtnRef = useRef<HTMLDivElement>(null);

  const runningCount = useMemo(
    () => agents.filter((a) => a.status === 'running').length,
    [agents],
  );
  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );
  const currentWorkspace =
    WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0];

  return (
    <header className="fixed top-3 left-3 right-3 z-40 pointer-events-none flex items-center justify-between gap-2">
      {/* Left: Logo + Workspace Dropdown + Tabs */}
      <div className="pointer-events-auto glass-panel !rounded-2xl px-2.5 py-1.5 flex items-center gap-2">
        {/* Logo */}
        <button
          type="button"
          onClick={() => useOfficeStore.getState().resetCamera()}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-white/5 transition-colors"
        >
          <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400/25 to-indigo-500/25 border border-sky-400/35 shadow-[0_0_16px_rgba(56,189,248,0.28)]">
            <Orbit className="h-4 w-4 text-sky-300" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
          </div>
          <span className="text-[13px] font-semibold tracking-tight text-white">
            Agent <span className="text-sky-400">HQ</span>
          </span>
        </button>

        <div className="h-5 w-px bg-white/10 hidden sm:block" />

        {/* Workspace dropdown */}
        <div ref={wsBtnRef} className="relative hidden md:block">
          <button
            type="button"
            onClick={() => {
              setWsOpen((v) => !v);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-200 hover:bg-white/8 transition-colors"
          >
            <span className="truncate max-w-[132px]">{currentWorkspace.name}</span>
            <span className="rounded px-1 py-0.5 font-mono text-[9px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/25">
              {currentWorkspace.badge}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          <AnimatePresence>
            {wsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.14 }}
                className="absolute left-0 mt-2 w-56 glass-panel p-1.5 z-50"
              >
                {WORKSPACES.map((ws) => {
                  const active = ws.id === workspaceId;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        setWorkspace(ws.id);
                        setWsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-colors ${
                        active
                          ? 'bg-sky-500/15 text-white'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {active ? (
                          <Check className="h-3.5 w-3.5 text-sky-400" />
                        ) : (
                          <span className="w-3.5" />
                        )}
                        {ws.name}
                      </span>
                      <span className="font-mono text-[9px] text-slate-400">
                        {ws.badge}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-5 w-px bg-white/10 hidden lg:block" />

        {/* Navigation tabs */}
        <nav className="flex items-center gap-0.5">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topbar-active-tab"
                    className="absolute inset-0 rounded-xl bg-white/10 border border-white/15"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="relative h-3.5 w-3.5" />
                <span className="relative hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right: Ask any agent + Agents pill + Notifications + Avatar */}
      <div className="pointer-events-auto glass-panel !rounded-2xl px-2 py-1.5 flex items-center gap-1.5">
        {/* Search / Command palette trigger */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-300 transition-colors"
        >
          <Search className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden lg:inline pr-3 text-slate-400">
            Ask any agent...
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            ⌘K
          </kbd>
        </button>

        {/* Live agent status pill */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20 font-mono text-[11px] text-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#4ade80]" />
          <span>
            {agents.length} agents · {runningCount} running
          </span>
        </div>

        {/* Notifications bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setWsOpen(false);
            }}
            className="relative flex h-8 w-8 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
            )}
          </button>

          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 mt-2 w-80 glass-panel p-2 z-50"
              >
                <div className="flex items-center justify-between px-2 py-1.5 mb-1">
                  <span className="text-xs font-semibold text-white">Activity</span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="font-mono text-[10px] text-sky-400 hover:text-sky-300"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {notifications.map((n) => {
                    const room = rooms.find((r) => r.id === n.roomId);
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          selectRoom(n.roomId);
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/5 transition-colors"
                      >
                        <span
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10"
                          style={{ backgroundColor: `${room?.color ?? '#38bdf8'}22` }}
                        >
                          <RoomIcon
                            name={room?.icon ?? 'Sparkles'}
                            className="h-3.5 w-3.5"
                            style={{ color: room?.color ?? '#38bdf8' }}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-slate-100 truncate">
                              {n.title}
                            </span>
                            {n.unread && (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {n.detail}
                          </p>
                          <span className="font-mono text-[9px] text-slate-500">
                            {n.time}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Avatar */}
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-400 text-[11px] font-bold text-white shadow-[0_0_12px_rgba(99,102,241,0.35)] border border-white/20"
          title="Anuj · Owner"
        >
          AK
        </button>
      </div>
    </header>
  );
}
