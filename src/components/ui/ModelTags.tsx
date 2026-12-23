import { useMemo } from 'react';
import { ModelTier } from '../../types/office';
import { useOfficeStore } from '../../store/useOfficeStore';

const MODEL_META: Array<{ tier: ModelTier; dot: string; ring: string; label: string }> = [
  { tier: 'Opus', dot: '#a855f7', ring: 'rgba(168,85,247,0.45)', label: 'Opus' },
  { tier: 'Sonnet', dot: '#38bdf8', ring: 'rgba(56,189,248,0.45)', label: 'Sonnet' },
  { tier: 'Haiku', dot: '#34d399', ring: 'rgba(52,211,153,0.45)', label: 'Haiku' },
];

export function ModelTags() {
  const agents = useOfficeStore((s) => s.agents);
  const highlightedModel = useOfficeStore((s) => s.highlightedModel);
  const toggleModelHighlight = useOfficeStore((s) => s.toggleModelHighlight);

  const counts = useMemo(() => {
    const map: Record<ModelTier, number> = { Opus: 0, Sonnet: 0, Haiku: 0 };
    for (const a of agents) {
      map[a.model] = (map[a.model] ?? 0) + 1;
    }
    return map;
  }, [agents]);

  return (
    <div className="fixed bottom-4 left-4 z-30 flex items-center gap-1.5 glass-panel !rounded-2xl px-2 py-1.5">
      {MODEL_META.map((m) => {
        const active = highlightedModel === m.tier;
        return (
          <button
            key={m.tier}
            type="button"
            onClick={() => toggleModelHighlight(m.tier)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-mono text-[11px] transition-all border ${
              active
                ? 'bg-white/12 text-white border-white/25'
                : highlightedModel
                  ? 'text-slate-500 border-transparent hover:text-slate-300'
                  : 'text-slate-200 border-transparent hover:bg-white/8'
            }`}
            title={`Highlight ${m.label} agents`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: m.dot,
                boxShadow: active ? `0 0 10px ${m.dot}` : `0 0 5px ${m.ring}`,
              }}
            />
            <span>{m.label}</span>
            <span className="text-slate-400 text-[10px]">{counts[m.tier]}</span>
          </button>
        );
      })}
    </div>
  );
}
