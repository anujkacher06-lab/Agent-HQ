import { AgentData } from '../types/office';

export interface FileAttachment {
  id: string;
  name: string;
  size: string;
  kind: 'doc' | 'video' | 'sheet' | 'image' | 'code';
}

export interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  timestamp: string;
  attachments?: FileAttachment[];
}

function nowLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getInitialThread(agent: AgentData): ChatMessage[] {
  const sampleAttachmentByRoom: Record<string, FileAttachment> = {
    research: { id: 'att-res', name: 'q4-agent-benchmarks.pdf', size: '2.4 MB', kind: 'doc' },
    scripts: { id: 'att-scr', name: 'thursday-hooks-v2.md', size: '48 KB', kind: 'doc' },
    social: { id: 'att-soc', name: 'launch-thread-preview.png', size: '1.1 MB', kind: 'image' },
    creative: { id: 'att-cre', name: 'broll-sequence-v3.mp4', size: '38.6 MB', kind: 'video' },
    analytics: { id: 'att-ana', name: 'retention-30s-cohort.csv', size: '312 KB', kind: 'sheet' },
    shop: { id: 'att-shp', name: 'holiday-bundle-pricing.xlsx', size: '184 KB', kind: 'sheet' },
    dev: { id: 'att-dev', name: 'mcp-router-v2.diff', size: '94 KB', kind: 'code' },
    inbox: { id: 'att-inb', name: 'sponsor-rate-reply.docx', size: '62 KB', kind: 'doc' },
  };

  return [
    {
      id: `init-1-${agent.id}`,
      sender: 'agent',
      text: `Hey! I'm ${agent.name} (${agent.role}, running on ${agent.model}). Currently working on: ${agent.taskLabel.toLowerCase()}.`,
      timestamp: '09:42',
    },
    {
      id: `init-2-${agent.id}`,
      sender: 'agent',
      text: `I pushed the latest working draft to The Brain and attached a snapshot below for review.`,
      timestamp: '09:43',
      attachments: [sampleAttachmentByRoom[agent.roomId] ?? sampleAttachmentByRoom.research],
    },
  ];
}

export function generateAgentReply(agent: AgentData, userPrompt: string): ChatMessage {
  const lower = userPrompt.toLowerCase();

  if (lower.includes('edit') && lower.includes('clip')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: `On it! Spinning up 3 sub-agents in the Sub-Agent Bay to process those clips in parallel. You'll see them wrap up shortly.`,
      timestamp: nowLabel(),
      attachments: [
        {
          id: `att-${Date.now()}`,
          name: 'clip-batch-queue.json',
          size: '14 KB',
          kind: 'code',
        },
      ],
    };
  }

  if (lower.includes('summary') || lower.includes('progress') || lower.includes('status')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: `Status update: "${agent.taskLabel}" is progressing smoothly. No blockers detected, and all connected MCP tools are synced.`,
      timestamp: nowLabel(),
    };
  }

  if (lower.includes('hook') || lower.includes('draft') || lower.includes('script')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: `Drafted 3 fresh angles with stronger 0–5s retention hooks and saved them to Google Drive.`,
      timestamp: nowLabel(),
      attachments: [
        {
          id: `att-${Date.now()}`,
          name: 'fresh-draft-angles.md',
          size: '26 KB',
          kind: 'doc',
        },
      ],
    };
  }

  return {
    id: `msg-${Date.now()}`,
    sender: 'agent',
    text: `Got it — queued "${userPrompt.slice(0, 72)}" under my ${agent.model} lane. I'll sync the output directly to The Brain and ping you once ready.`,
    timestamp: nowLabel(),
  };
}
