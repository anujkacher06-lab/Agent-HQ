import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileCode2,
  FileSpreadsheet,
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Paperclip,
  Send,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  FileAttachment,
  generateAgentReply,
  getInitialThread,
} from '../../services/chatService';
import { dispatchClipSubAgents } from '../../services/subAgentService';
import { useOfficeStore } from '../../store/useOfficeStore';
import { VoiceModal } from './VoiceModal';

function AttachmentIcon({ kind }: { kind: FileAttachment['kind'] }) {
  switch (kind) {
    case 'video':
      return <Film className="h-4 w-4 text-purple-300" />;
    case 'sheet':
      return <FileSpreadsheet className="h-4 w-4 text-emerald-300" />;
    case 'image':
      return <ImageIcon className="h-4 w-4 text-pink-300" />;
    case 'code':
      return <FileCode2 className="h-4 w-4 text-sky-300" />;
    default:
      return <FileText className="h-4 w-4 text-amber-300" />;
  }
}

export function AgentChatPanel() {
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);
  const activeTab = useOfficeStore((s) => s.activeTab);
  const agents = useOfficeStore((s) => s.agents);
  const rooms = useOfficeStore((s) => s.rooms);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const pushToast = useOfficeStore((s) => s.pushToast);

  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>({});
  const [input, setInput] = useState('');
  const [typingAgentId, setTypingAgentId] = useState<string | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  const agent = useMemo(
    () => agents.find((a) => a.id === selectedAgentId) ?? null,
    [agents, selectedAgentId],
  );
  const room = useMemo(
    () => (agent ? rooms.find((r) => r.id === agent.roomId) ?? null : null),
    [rooms, agent],
  );

  // Seed initial thread lazily per agent
  useEffect(() => {
    if (!agent) return;
    setThreads((prev) => {
      if (prev[agent.id]) return prev;
      return { ...prev, [agent.id]: getInitialThread(agent) };
    });
  }, [agent]);

  const messages = agent ? threads[agent.id] ?? [] : [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, typingAgentId]);

  const sendMessage = (rawText: string) => {
    if (!agent || !room) return;
    const text = rawText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setThreads((prev) => ({
      ...prev,
      [agent.id]: [...(prev[agent.id] ?? getInitialThread(agent)), userMsg],
    }));
    setInput('');
    setTypingAgentId(agent.id);

    const targetAgent = agent;
    const lower = text.toLowerCase();
    const shouldSpawnClips = lower.includes('edit') && lower.includes('clip');

    if (shouldSpawnClips) {
      dispatchClipSubAgents(targetAgent.roomId);
    }

    window.setTimeout(() => {
      const reply = generateAgentReply(targetAgent, text);
      setThreads((prev) => ({
        ...prev,
        [targetAgent.id]: [...(prev[targetAgent.id] ?? []), reply],
      }));
      setTypingAgentId((cur) => (cur === targetAgent.id ? null : cur));
    }, 850);
  };

  return (
    <>
      <AnimatePresence>
        {agent && room && activeTab === 'office' && (
          <motion.aside
            key={agent.id}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 28 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="fixed right-3 top-[68px] bottom-[174px] z-30 w-[364px] max-w-[calc(100vw-24px)] glass-panel flex flex-col overflow-hidden"
            style={{ borderColor: `${room.color}48` }}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <span
                    className="h-9 w-9 rounded-full border border-white/25 flex items-center justify-center text-sm font-semibold text-white"
                    style={{
                      backgroundColor: agent.avatarColor,
                      boxShadow: `0 0 18px ${room.color}44`,
                    }}
                  >
                    {agent.name[0]}
                  </span>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#0a1226]"
                    style={{
                      backgroundColor:
                        agent.status === 'running'
                          ? '#4ade80'
                          : agent.status === 'waiting'
                            ? '#facc15'
                            : '#64748b',
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {agent.name}
                    </h3>
                    <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                      {agent.model}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-slate-400 truncate">
                    {agent.role} · {room.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => selectAgent(null)}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto thin-scroll p-3.5 space-y-3"
            >
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                        isUser
                          ? 'text-white rounded-br-md border border-white/15'
                          : 'bg-white/[0.06] text-slate-100 rounded-bl-md border border-white/10'
                      }`}
                      style={
                        isUser
                          ? {
                              background: `linear-gradient(135deg, ${room.color}dd, #3b82f6dd)`,
                            }
                          : undefined
                      }
                    >
                      <p>{msg.text}</p>

                      {/* File attachment cards */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-2.5 space-y-1.5">
                          {msg.attachments.map((att) => (
                            <button
                              key={att.id}
                              type="button"
                              onClick={() =>
                                pushToast({
                                  id: `att-toast-${Date.now()}`,
                                  title: `Opened ${att.name}`,
                                  subtitle: `${att.size} · ${agent.name}`,
                                  roomId: agent.roomId,
                                  time: 'just now',
                                })
                              }
                              className="w-full flex items-center gap-2.5 rounded-xl bg-[#070f22]/75 hover:bg-[#0a1632] border border-white/10 px-2.5 py-2 text-left transition-colors"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] border border-white/10">
                                <AttachmentIcon kind={att.kind} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-medium text-slate-100 truncate">
                                  {att.name}
                                </p>
                                <p className="font-mono text-[9.5px] text-slate-400">
                                  {att.size} · click to preview
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="font-mono text-[9px] text-slate-500 mt-1 px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                );
              })}

              {typingAgentId === agent.id && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-md bg-white/[0.06] border border-white/10 px-3.5 py-2.5 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick prompts */}
            <div className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {['Summarize progress', 'Draft hooks', 'Edit 3 clips'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="whitespace-nowrap rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input bar with Mic button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 pt-1.5 border-t border-white/10 flex items-center gap-1.5 shrink-0"
            >
              <button
                type="button"
                onClick={() =>
                  pushToast({
                    id: `clip-toast-${Date.now()}`,
                    title: 'Attach file (mock)',
                    subtitle: 'Ready for Google Drive / local upload',
                    roomId: agent.roomId,
                    time: 'just now',
                  })
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors"
                title="Attach file"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Message ${agent.name}...`}
                className="flex-1 min-w-0 h-9 rounded-xl bg-white/[0.05] border border-white/10 px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400/50 transition-colors"
              />

              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-300 transition-colors"
                title="Voice mode (Web Speech API)"
              >
                <Mic className="h-4 w-4" />
              </button>

              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white transition-all disabled:opacity-35"
                style={{
                  backgroundColor: room.color,
                  boxShadow: input.trim() ? `0 0 14px ${room.color}66` : 'none',
                }}
                title="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>

      {agent && room && (
        <VoiceModal
          open={voiceOpen}
          agentName={agent.name}
          accentColor={room.emissive}
          onClose={() => setVoiceOpen(false)}
          onSendTranscript={(text) => sendMessage(text)}
        />
      )}
    </>
  );
}
