import { AgentData, BrainState, RoomData, RoomId, TaskItem } from '../types/office';

/**
 * Isometric layout math:
 * Camera sits at (+28, +26, +28) looking at (0, 0, 0).
 * Projected onto XZ plane:
 *   Screen UP    = (-1, -1) => atan2(z, x) = -135 deg
 *   Screen RIGHT = (+1, -1) => atan2(z, x) = -45 deg
 * So moving CLOCKWISE on screen from the top increases angleDeg by +45 deg per room.
 */
export const ROOM_RING_RADIUS = 14.2;
export const ROOM_SIZE = 5.8;
export const ROOM_HEIGHT = 2.35;
export const BRAIN_RADIUS = 3.55;

function polarPos(angleDeg: number, radius = ROOM_RING_RADIUS): [number, number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [Math.cos(rad) * radius, 0, Math.sin(rad) * radius];
}

export const INITIAL_BRAIN_STATE: BrainState = {
  notesCount: 1842,
  label: 'THE BRAIN',
  sharedMemoryStatus: 'shared memory',
};

export const ROOMS: RoomData[] = [
  {
    id: 'research',
    name: 'Research',
    icon: 'Search',
    color: '#3b82f6',
    accentSoft: '#1e3a8a',
    emissive: '#60a5fa',
    angleDeg: -135, // Top (12:00)
    position: polarPos(-135),
    decor: 'research-board',
    tools: ['Google Drive', 'Notion', 'Perplexity', 'Slack'],
    skills: [
      { name: 'Deep web synthesis', level: 94 },
      { name: 'Citation checking', level: 88 },
      { name: 'Competitor briefs', level: 81 },
    ],
    metrics: {
      tasksToday: 18,
      tasksSparkline: [4, 7, 6, 11, 13, 15, 18],
      runningSparkline: [1, 2, 1, 3, 2, 2, 2],
      avgTurnaroundMin: 6.4,
      turnaroundSparkline: [8.2, 7.5, 7.8, 6.9, 6.6, 6.5, 6.4],
    },
  },
  {
    id: 'scripts',
    name: 'Scripts',
    icon: 'FileText',
    color: '#eab308',
    accentSoft: '#713f12',
    emissive: '#facc15',
    angleDeg: -90, // Top-Right (1:30)
    position: polarPos(-90),
    decor: 'scripts-board',
    tools: ['Google Drive', 'Notion', 'Slack', 'CapCut'],
    skills: [
      { name: 'Hook drafting', level: 96 },
      { name: 'Story pacing', level: 89 },
      { name: 'CTA optimization', level: 78 },
    ],
    metrics: {
      tasksToday: 24,
      tasksSparkline: [5, 9, 12, 14, 17, 20, 24],
      runningSparkline: [1, 1, 2, 2, 3, 2, 2],
      avgTurnaroundMin: 4.8,
      turnaroundSparkline: [6.4, 5.9, 5.5, 5.2, 5.0, 4.9, 4.8],
    },
  },
  {
    id: 'social',
    name: 'Social',
    icon: 'Share2',
    color: '#ec4899',
    accentSoft: '#831843',
    emissive: '#f472b6',
    angleDeg: -45, // Right (3:00)
    position: polarPos(-45),
    decor: 'social-grid',
    tools: ['Slack', 'Canva', 'Buffer', 'Google Drive'],
    skills: [
      { name: 'Thread repurposing', level: 92 },
      { name: 'Trend spotting', level: 85 },
      { name: 'Reply drafting', level: 90 },
    ],
    metrics: {
      tasksToday: 31,
      tasksSparkline: [8, 12, 16, 19, 23, 27, 31],
      runningSparkline: [2, 2, 1, 2, 2, 3, 2],
      avgTurnaroundMin: 3.1,
      turnaroundSparkline: [4.2, 3.8, 3.6, 3.4, 3.3, 3.2, 3.1],
    },
  },
  {
    id: 'creative',
    name: 'Creative',
    icon: 'Sparkles',
    color: '#a855f7',
    accentSoft: '#581c87',
    emissive: '#c084fc',
    angleDeg: 0, // Bottom-Right (4:30)
    position: polarPos(0),
    decor: 'creative-canvas',
    tools: ['CapCut', 'Canva', 'Google Drive', 'Slack'],
    skills: [
      { name: 'Short-form editing', level: 95 },
      { name: 'Thumbnail design', level: 91 },
      { name: 'Motion graphics', level: 83 },
    ],
    metrics: {
      tasksToday: 16,
      tasksSparkline: [3, 5, 6, 9, 11, 13, 16],
      runningSparkline: [1, 2, 2, 3, 2, 2, 2],
      avgTurnaroundMin: 9.2,
      turnaroundSparkline: [11.5, 10.9, 10.4, 10.1, 9.7, 9.4, 9.2],
    },
  },
  {
    id: 'analytics',
    name: 'Analytics',
    icon: 'BarChart3',
    color: '#14b8a6',
    accentSoft: '#134e4a',
    emissive: '#2dd4bf',
    angleDeg: 45, // Bottom (6:00)
    position: polarPos(45),
    decor: 'analytics-charts',
    tools: ['Google Drive', 'Sheets', 'Slack', 'BigQuery'],
    skills: [
      { name: 'Retention analysis', level: 93 },
      { name: 'Funnel attribution', level: 84 },
      { name: 'Anomaly alerts', level: 89 },
    ],
    metrics: {
      tasksToday: 12,
      tasksSparkline: [2, 4, 5, 7, 8, 10, 12],
      runningSparkline: [1, 1, 2, 1, 1, 2, 1],
      avgTurnaroundMin: 5.5,
      turnaroundSparkline: [7.1, 6.8, 6.4, 6.1, 5.8, 5.6, 5.5],
    },
  },
  {
    id: 'shop',
    name: 'Shop',
    icon: 'ShoppingBag',
    color: '#ef4444',
    accentSoft: '#7f1d1d',
    emissive: '#f87171',
    angleDeg: 90, // Bottom-Left (7:30)
    position: polarPos(90),
    decor: 'shop-shelves',
    tools: ['Shopify', 'Stripe', 'Slack', 'Canva'],
    skills: [
      { name: 'Product copywriting', level: 87 },
      { name: 'Pricing experiments', level: 79 },
      { name: 'Cart recovery', level: 84 },
    ],
    metrics: {
      tasksToday: 14,
      tasksSparkline: [3, 4, 6, 8, 10, 12, 14],
      runningSparkline: [0, 1, 1, 2, 1, 1, 1],
      avgTurnaroundMin: 4.3,
      turnaroundSparkline: [5.6, 5.2, 4.9, 4.7, 4.6, 4.4, 4.3],
    },
  },
  {
    id: 'dev',
    name: 'Dev',
    icon: 'Code2',
    color: '#22c55e',
    accentSoft: '#14532d',
    emissive: '#4ade80',
    angleDeg: 135, // Left (9:00)
    position: polarPos(135),
    decor: 'dev-rack',
    tools: ['GitHub', 'Vercel', 'Slack', 'Google Drive'],
    skills: [
      { name: 'Full-stack shipping', level: 97 },
      { name: 'Automated QA', level: 91 },
      { name: 'API integrations', level: 94 },
    ],
    metrics: {
      tasksToday: 21,
      tasksSparkline: [4, 7, 9, 12, 15, 18, 21],
      runningSparkline: [2, 2, 2, 1, 2, 1, 1],
      avgTurnaroundMin: 7.8,
      turnaroundSparkline: [9.5, 9.0, 8.6, 8.4, 8.1, 7.9, 7.8],
    },
  },
  {
    id: 'inbox',
    name: 'Inbox',
    icon: 'Mail',
    color: '#f97316',
    accentSoft: '#7c2d12',
    emissive: '#fb923c',
    angleDeg: 180, // Top-Left (10:30)
    position: polarPos(180),
    decor: 'inbox-mail',
    tools: ['Gmail', 'Slack', 'Google Drive', 'Calendar'],
    skills: [
      { name: 'Priority triage', level: 95 },
      { name: 'Sponsor replies', level: 88 },
      { name: 'Follow-up scheduling', level: 90 },
    ],
    metrics: {
      tasksToday: 29,
      tasksSparkline: [7, 11, 14, 18, 21, 25, 29],
      runningSparkline: [1, 2, 1, 1, 2, 1, 1],
      avgTurnaroundMin: 2.2,
      turnaroundSparkline: [3.1, 2.9, 2.7, 2.6, 2.4, 2.3, 2.2],
    },
  },
];

export const ROOM_MAP: Record<RoomId, RoomData> = ROOMS.reduce(
  (acc, room) => {
    acc[room.id] = room;
    return acc;
  },
  {} as Record<RoomId, RoomData>,
);

/**
 * 31 agents total · 12 running:
 *  Research: 4 (2 running)
 *  Scripts:  4 (2 running)
 *  Social:   4 (2 running)
 *  Creative: 5 (2 running)
 *  Analytics:3 (1 running)
 *  Shop:     3 (1 running)
 *  Dev:      5 (1 running)
 *  Inbox:    3 (1 running)
 */
export const AGENTS: AgentData[] = [
  // Research (4, 2 running)
  { id: 'res-1', roomId: 'research', name: 'Nova', role: 'Lead Researcher', model: 'Opus', status: 'running', taskLabel: 'Synthesizing Q4 AI agent benchmarks', avatarColor: '#3b82f6', hairColor: '#1e293b', skinColor: '#f1c27d', hasHeadset: true, deskIndex: 0, phaseOffset: 0.2 },
  { id: 'res-2', roomId: 'research', name: 'Iris', role: 'Source Verifier', model: 'Sonnet', status: 'running', taskLabel: 'Cross-checking 14 citations', avatarColor: '#60a5fa', hairColor: '#451a03', skinColor: '#c68642', deskIndex: 1, phaseOffset: 1.1 },
  { id: 'res-3', roomId: 'research', name: 'Atlas', role: 'Trend Scout', model: 'Haiku', status: 'idle', taskLabel: 'Waiting for morning crawl', avatarColor: '#2563eb', hairColor: '#0f172a', skinColor: '#ffdbac', deskIndex: 2, phaseOffset: 2.4 },
  { id: 'res-4', roomId: 'research', name: 'Echo', role: 'Brief Writer', model: 'Sonnet', status: 'waiting', taskLabel: 'Review competitor matrix', avatarColor: '#93c5fd', hairColor: '#7c2d12', skinColor: '#e0ac69', hasHeadset: true, deskIndex: 3, phaseOffset: 3.7 },

  // Scripts (4, 2 running)
  { id: 'scr-1', roomId: 'scripts', name: 'Quill', role: 'Head Scriptwriter', model: 'Opus', status: 'running', taskLabel: 'Drafting 5 hooks for Thursday', avatarColor: '#eab308', hairColor: '#1c1917', skinColor: '#f1c27d', hasHeadset: true, deskIndex: 0, phaseOffset: 0.5 },
  { id: 'scr-2', roomId: 'scripts', name: 'Verse', role: 'Retention Editor', model: 'Sonnet', status: 'running', taskLabel: 'Tightening intro pacing', avatarColor: '#facc15', hairColor: '#422006', skinColor: '#8d5524', deskIndex: 1, phaseOffset: 1.9 },
  { id: 'scr-3', roomId: 'scripts', name: 'Fable', role: 'Story Architect', model: 'Opus', status: 'idle', taskLabel: 'Outline saved to Drive', avatarColor: '#ca8a04', hairColor: '#3f3f46', skinColor: '#ffdbac', deskIndex: 2, phaseOffset: 2.8 },
  { id: 'scr-4', roomId: 'scripts', name: 'Rhyme', role: 'CTA Specialist', model: 'Haiku', status: 'waiting', taskLabel: 'Approve end-screen copy', avatarColor: '#fde047', hairColor: '#27272a', skinColor: '#e0ac69', deskIndex: 3, phaseOffset: 4.1 },

  // Social (4, 2 running)
  { id: 'soc-1', roomId: 'social', name: 'Pulse', role: 'Social Lead', model: 'Sonnet', status: 'running', taskLabel: 'Scheduling X & LinkedIn threads', avatarColor: '#ec4899', hairColor: '#1e1b4b', skinColor: '#e0ac69', hasHeadset: true, deskIndex: 0, phaseOffset: 0.7 },
  { id: 'soc-2', roomId: 'social', name: 'Spark', role: 'Reply Agent', model: 'Haiku', status: 'running', taskLabel: 'Drafting 18 community replies', avatarColor: '#f472b6', hairColor: '#4c0519', skinColor: '#f1c27d', deskIndex: 1, phaseOffset: 1.6 },
  { id: 'soc-3', roomId: 'social', name: 'Vibe', role: 'Carousel Strategist', model: 'Sonnet', status: 'idle', taskLabel: 'Synced with Creative team', avatarColor: '#db2777', hairColor: '#0f172a', skinColor: '#c68642', deskIndex: 2, phaseOffset: 3.1 },
  { id: 'soc-4', roomId: 'social', name: 'Halo', role: 'Clip Repurposer', model: 'Haiku', status: 'idle', taskLabel: 'Queued 6 vertical cuts', avatarColor: '#f9a8d4', hairColor: '#581c87', skinColor: '#ffdbac', deskIndex: 3, phaseOffset: 4.8 },

  // Creative (5, 2 running)
  { id: 'cre-1', roomId: 'creative', name: 'Prism', role: 'Creative Director', model: 'Opus', status: 'running', taskLabel: 'Directing Thursday thumbnail A/B', avatarColor: '#a855f7', hairColor: '#0f172a', skinColor: '#f1c27d', hasHeadset: true, deskIndex: 0, phaseOffset: 0.4 },
  { id: 'cre-2', roomId: 'creative', name: 'Pixel', role: 'Video Editor', model: 'Sonnet', status: 'running', taskLabel: 'Cutting B-roll sequence v3', avatarColor: '#c084fc', hairColor: '#3b0764', skinColor: '#c68642', deskIndex: 1, phaseOffset: 1.3 },
  { id: 'cre-3', roomId: 'creative', name: 'Loom', role: 'Motion Designer', model: 'Sonnet', status: 'idle', taskLabel: 'Lower-thirds exported', avatarColor: '#9333ea', hairColor: '#1e293b', skinColor: '#ffdbac', deskIndex: 2, phaseOffset: 2.2 },
  { id: 'cre-4', roomId: 'creative', name: 'Hue', role: 'Colorist', model: 'Haiku', status: 'waiting', taskLabel: 'Review LUT presets', avatarColor: '#d8b4fe', hairColor: '#451a03', skinColor: '#e0ac69', deskIndex: 3, phaseOffset: 3.5 },
  { id: 'cre-5', roomId: 'creative', name: 'Frame', role: 'Thumbnail Artist', model: 'Sonnet', status: 'idle', taskLabel: 'Waiting on script lock', avatarColor: '#7e22ce', hairColor: '#27272a', skinColor: '#8d5524', deskIndex: 4, phaseOffset: 5.0 },

  // Analytics (3, 1 running)
  { id: 'ana-1', roomId: 'analytics', name: 'Delta', role: 'Data Analyst', model: 'Opus', status: 'running', taskLabel: 'Auditing 30s retention drop-off', avatarColor: '#14b8a6', hairColor: '#0f172a', skinColor: '#ffdbac', hasHeadset: true, deskIndex: 0, phaseOffset: 0.9 },
  { id: 'ana-2', roomId: 'analytics', name: 'Metric', role: 'Attribution Scout', model: 'Sonnet', status: 'idle', taskLabel: 'Weekly cohort refreshed', avatarColor: '#2dd4bf', hairColor: '#3f3f46', skinColor: '#c68642', deskIndex: 1, phaseOffset: 2.1 },
  { id: 'ana-3', roomId: 'analytics', name: 'Sigma', role: 'Forecast Agent', model: 'Haiku', status: 'idle', taskLabel: 'Next run at 18:00', avatarColor: '#0d9488', hairColor: '#1e293b', skinColor: '#f1c27d', deskIndex: 2, phaseOffset: 3.9 },

  // Shop (3, 1 running)
  { id: 'shp-1', roomId: 'shop', name: 'Mint', role: 'Merch Strategist', model: 'Sonnet', status: 'running', taskLabel: 'Refreshing bundle landing page', avatarColor: '#ef4444', hairColor: '#1c1917', skinColor: '#e0ac69', hasHeadset: true, deskIndex: 0, phaseOffset: 0.3 },
  { id: 'shp-2', roomId: 'shop', name: 'Vault', role: 'Pricing Analyst', model: 'Haiku', status: 'waiting', taskLabel: 'Approve holiday discount', avatarColor: '#f87171', hairColor: '#451a03', skinColor: '#f1c27d', deskIndex: 1, phaseOffset: 1.7 },
  { id: 'shp-3', roomId: 'shop', name: 'Cart', role: 'Lifecycle Copy', model: 'Haiku', status: 'idle', taskLabel: 'Recovery sequence live', avatarColor: '#dc2626', hairColor: '#0f172a', skinColor: '#8d5524', deskIndex: 2, phaseOffset: 3.3 },

  // Dev (5, 1 running)
  { id: 'dev-1', roomId: 'dev', name: 'Byte', role: 'Staff Engineer', model: 'Opus', status: 'running', taskLabel: 'Shipping MCP tool router v2', avatarColor: '#22c55e', hairColor: '#0f172a', skinColor: '#f1c27d', hasHeadset: true, deskIndex: 0, phaseOffset: 0.6 },
  { id: 'dev-2', roomId: 'dev', name: 'Kube', role: 'Infra Agent', model: 'Sonnet', status: 'idle', taskLabel: 'All health checks green', avatarColor: '#4ade80', hairColor: '#27272a', skinColor: '#c68642', deskIndex: 1, phaseOffset: 1.5 },
  { id: 'dev-3', roomId: 'dev', name: 'Lint', role: 'QA Reviewer', model: 'Haiku', status: 'waiting', taskLabel: 'Review PR #412 diff', avatarColor: '#16a34a', hairColor: '#422006', skinColor: '#ffdbac', deskIndex: 2, phaseOffset: 2.7 },
  { id: 'dev-4', roomId: 'dev', name: 'Patch', role: 'Bug Triager', model: 'Haiku', status: 'idle', taskLabel: 'Zero P0 issues open', avatarColor: '#86efac', hairColor: '#1e293b', skinColor: '#e0ac69', deskIndex: 3, phaseOffset: 3.8 },
  { id: 'dev-5', roomId: 'dev', name: 'Node', role: 'API Integrator', model: 'Sonnet', status: 'idle', taskLabel: 'Webhook tests passing', avatarColor: '#15803d', hairColor: '#3f3f46', skinColor: '#8d5524', deskIndex: 4, phaseOffset: 4.9 },

  // Inbox (3, 1 running)
  { id: 'inb-1', roomId: 'inbox', name: 'Relay', role: 'Inbox Lead', model: 'Sonnet', status: 'running', taskLabel: 'Triaging 24 priority emails', avatarColor: '#f97316', hairColor: '#1e293b', skinColor: '#ffdbac', hasHeadset: true, deskIndex: 0, phaseOffset: 0.8 },
  { id: 'inb-2', roomId: 'inbox', name: 'Courier', role: 'Sponsor Liaison', model: 'Opus', status: 'waiting', taskLabel: 'Review sponsor rate reply', avatarColor: '#fb923c', hairColor: '#451a03', skinColor: '#c68642', deskIndex: 1, phaseOffset: 2.3 },
  { id: 'inb-3', roomId: 'inbox', name: 'Chime', role: 'Scheduler', model: 'Haiku', status: 'idle', taskLabel: 'Calendar conflicts cleared', avatarColor: '#ea580c', hairColor: '#0f172a', skinColor: '#f1c27d', deskIndex: 2, phaseOffset: 4.2 },
];

export const INITIAL_TASKS: TaskItem[] = [
  { id: 't-1', title: 'Draft 5 hooks for Thursday video', roomId: 'scripts', agentId: 'scr-1', status: 'running', progress: 72, updatedAt: '1m ago' },
  { id: 't-2', title: 'Synthesize Q4 AI agent benchmarks', roomId: 'research', agentId: 'res-1', status: 'running', progress: 58, updatedAt: '2m ago' },
  { id: 't-3', title: 'Approve end-screen CTA copy', roomId: 'scripts', agentId: 'scr-4', status: 'waiting', progress: 100, updatedAt: '4m ago', needsApproval: true },
  { id: 't-4', title: 'Review sponsor rate reply draft', roomId: 'inbox', agentId: 'inb-2', status: 'waiting', progress: 100, updatedAt: '6m ago', needsApproval: true },
  { id: 't-5', title: 'Cut B-roll sequence v3', roomId: 'creative', agentId: 'cre-2', status: 'running', progress: 41, updatedAt: 'just now' },
  { id: 't-6', title: 'Ship MCP tool router v2', roomId: 'dev', agentId: 'dev-1', status: 'running', progress: 84, updatedAt: '3m ago' },
  { id: 't-7', title: 'Approve holiday bundle discount', roomId: 'shop', agentId: 'shp-2', status: 'waiting', progress: 100, updatedAt: '9m ago', needsApproval: true },
  { id: 't-8', title: 'Schedule X & LinkedIn launch thread', roomId: 'social', agentId: 'soc-1', status: 'running', progress: 65, updatedAt: '2m ago' },
  { id: 't-9', title: 'Audit 30s retention drop-off', roomId: 'analytics', agentId: 'ana-1', status: 'running', progress: 49, updatedAt: '5m ago' },
  { id: 't-10', title: 'Morning competitor matrix export', roomId: 'research', agentId: 'res-3', status: 'done', progress: 100, updatedAt: '24m ago' },
  { id: 't-11', title: 'Calendar conflicts cleanup', roomId: 'inbox', agentId: 'inb-3', status: 'done', progress: 100, updatedAt: '41m ago' },
];
