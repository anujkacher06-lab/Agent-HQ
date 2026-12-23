import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore';

/**
 * Isometric projection helper for the mini SVG map:
 * Screen right = (+1, -1), Screen down = (+1, +1)
 */
function projectToMinimap(x: number, z: number): [number, number] {
  const isoX = (x - z) * 0.7071;
  const isoY = (x + z) * 0.7071;
  const scale = 2.6;
  return [64 + isoX * scale, 60 + isoY * scale];
}

export function MinimapControls() {
  const rooms = useOfficeStore((s) => s.rooms);
  const selectedRoomId = useOfficeStore((s) => s.selectedRoomId);
  const hoveredRoomId = useOfficeStore((s) => s.hoveredRoomId);
  const selectRoom = useOfficeStore((s) => s.selectRoom);
  const setHoveredRoom = useOfficeStore((s) => s.setHoveredRoom);
  const adjustZoom = useOfficeStore((s) => s.adjustZoom);
  const resetCamera = useOfficeStore((s) => s.resetCamera);

  return (
    <div className="fixed bottom-4 right-4 z-30 glass-panel p-2 flex flex-col gap-2 w-[144px]">
      {/* Stylized isometric SVG minimap */}
      <div className="relative rounded-xl bg-[#050c1d]/85 border border-white/10 overflow-hidden">
        <svg viewBox="0 0 128 120" className="w-full h-[112px] block">
          {/* Concentric guide ring */}
          <circle
            cx={64}
            cy={60}
            r={37}
            fill="none"
            stroke="rgba(148,163,184,0.16)"
            strokeDasharray="2 3"
          />

          {/* Connector lines to Brain */}
          {rooms.map((room) => {
            const [rx, ry] = projectToMinimap(room.position[0], room.position[2]);
            return (
              <line
                key={`line-${room.id}`}
                x1={64}
                y1={60}
                x2={rx}
                y2={ry}
                stroke={room.color}
                strokeOpacity={selectedRoomId === room.id ? 0.9 : 0.35}
                strokeWidth={selectedRoomId === room.id ? 1.8 : 1}
              />
            );
          })}

          {/* The Brain center node */}
          <circle
            cx={64}
            cy={60}
            r={8.5}
            fill="rgba(56,189,248,0.18)"
            stroke="#38bdf8"
            strokeWidth={1.2}
            className="cursor-pointer"
            onClick={resetCamera}
          />
          <circle cx={64} cy={60} r={3.2} fill="#7dd3fc" className="pointer-events-none" />

          {/* 8 Room nodes */}
          {rooms.map((room) => {
            const [rx, ry] = projectToMinimap(room.position[0], room.position[2]);
            const isActive = selectedRoomId === room.id || hoveredRoomId === room.id;
            return (
              <g
                key={room.id}
                className="cursor-pointer"
                onClick={() => selectRoom(room.id)}
                onMouseEnter={() => setHoveredRoom(room.id)}
                onMouseLeave={() => setHoveredRoom(null)}
              >
                {isActive && (
                  <circle
                    cx={rx}
                    cy={ry}
                    r={9.5}
                    fill={`${room.color}33`}
                    stroke={room.color}
                    strokeWidth={1}
                  />
                )}
                <circle
                  cx={rx}
                  cy={ry}
                  r={isActive ? 5.6 : 4.6}
                  fill={room.color}
                  stroke="#0b1326"
                  strokeWidth={1.2}
                />
                <title>{room.name}</title>
              </g>
            );
          })}
        </svg>

        <span className="pointer-events-none absolute top-1.5 left-2 font-mono text-[9px] uppercase tracking-wider text-slate-400/80">
          Map
        </span>
      </div>

      {/* Zoom / Reset Controls */}
      <div className="grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={() => adjustZoom(-10)}
          className="flex h-7 items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/12 border border-white/10 text-slate-200 transition-colors"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(10)}
          className="flex h-7 items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/12 border border-white/10 text-slate-200 transition-colors"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={resetCamera}
          className="flex h-7 items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/12 border border-white/10 text-sky-300 transition-colors"
          title="Reset camera (R)"
          aria-label="Reset camera"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
