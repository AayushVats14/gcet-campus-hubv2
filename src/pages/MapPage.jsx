import { useState, useMemo } from "react";
import {
  Navigation,
  ArrowLeftRight,
  Footprints,
  RotateCcw,
} from "lucide-react";
import { MAP_NODES, MAP_GRAPH } from "../data/seedData";
import { calculateDijkstra } from "../utils/dijkstra";

export default function MapPage() {
  const [startNode, setStartNode] = useState("gate");
  const [endNode, setEndNode] = useState("block_b");
  const [route, setRoute] = useState(() =>
    calculateDijkstra(MAP_GRAPH, "gate", "block_b"),
  );

  const nodeById = useMemo(
    () => Object.fromEntries(MAP_NODES.map((n) => [n.id, n])),
    [],
  );

  const edges = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const [from, neighbors] of Object.entries(MAP_GRAPH)) {
      for (const [to, weight] of Object.entries(neighbors)) {
        const key = [from, to].sort().join("--");
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ from, to, weight });
        }
      }
    }
    return list;
  }, []);

  const runRoute = (start, end) => {
    if (start && end && start !== end) {
      setRoute(calculateDijkstra(MAP_GRAPH, start, end));
    } else {
      setRoute({ path: [], totalDistance: 0, estimatedMinutes: 0 });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runRoute(startNode, endNode);
  };

  const handleSwap = () => {
    setStartNode(endNode);
    setEndNode(startNode);
    runRoute(endNode, startNode);
  };

  const handleClear = () => {
    setStartNode("");
    setEndNode("");
    setRoute({ path: [], totalDistance: 0, estimatedMinutes: 0 });
  };

  const handleNodeClick = (nodeId) => {
    if (!startNode || (startNode && endNode)) {
      setStartNode(nodeId);
      setEndNode("");
      setRoute({ path: [], totalDistance: 0, estimatedMinutes: 0 });
    } else if (nodeId !== startNode) {
      setEndNode(nodeId);
      runRoute(startNode, nodeId);
    }
  };

  const polylinePoints = route.path
    .map((id) => {
      const n = nodeById[id];
      return n ? `${n.x},${n.y}` : "";
    })
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Navigation className="w-7 h-7 text-blue-400" />
            GCET Campus Navigator
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Shortest-path routing powered by Dijkstra&apos;s Algorithm. Click
            any two blocks or use the selector.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Start
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />{" "}
            Destination
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Waypoint
          </span>
        </div>
      </div>

      {/* Controls Bar */}
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 p-4 rounded-2xl border border-slate-800 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_auto] gap-3 items-end"
      >
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Start Location
          </label>
          <select
            value={startNode}
            onChange={(e) => {
              setStartNode(e.target.value);
              runRoute(e.target.value, endNode);
            }}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="">Select start...</option>
            {MAP_NODES.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          title="Swap start and destination"
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition self-end flex justify-center cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Destination
          </label>
          <select
            value={endNode}
            onChange={(e) => {
              setEndNode(e.target.value);
              runRoute(startNode, e.target.value);
            }}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="">Select destination...</option>
            {MAP_NODES.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition cursor-pointer"
        >
          Find Route
        </button>

        <button
          type="button"
          onClick={handleClear}
          title="Clear route"
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition flex justify-center cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </form>

      {/* Interactive SVG Map */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <style>{`
          @keyframes dashFlow {
            to { stroke-dashoffset: -28; }
          }
          .route-dash {
            stroke-dasharray: 10 4;
            animation: dashFlow 0.9s linear infinite;
          }
        `}</style>

        <svg
          viewBox="0 0 860 560"
          className="w-full h-auto block select-none bg-[#0b1120]"
        >
          <defs>
            <pattern
              id="campus-grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#1e293b"
                strokeWidth="0.8"
              />
            </pattern>
            <filter id="blue-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid & Campus Boundary */}
          <rect width="860" height="560" fill="url(#campus-grid)" />
          <rect
            x="24"
            y="20"
            width="788"
            height="520"
            rx="24"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2"
            strokeDasharray="6 6"
          />

          {/* Main Ground Field */}
          <rect
            x="345"
            y="88"
            width="245"
            height="132"
            rx="24"
            fill="#064e3b"
            fillOpacity="0.22"
            stroke="#10b981"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />

          {/* CDE Ground Patch */}
          <ellipse
            cx="465"
            cy="370"
            rx="72"
            ry="38"
            fill="#064e3b"
            fillOpacity="0.22"
            stroke="#10b981"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />

          {/* Eastern Road Hint (India Expo Mart Rd / Metro Side) */}
          <line
            x1="834"
            y1="30"
            x2="834"
            y2="530"
            stroke="#1e293b"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <text
            x="838"
            y="280"
            textAnchor="middle"
            fill="#475569"
            fontSize="9"
            fontWeight="700"
            fontFamily="monospace"
            transform="rotate(-90 838 280)"
          >
            INDIA EXPO MART RD • KNOWLEDGE PARK II
          </text>

          {/* Campus Walkways (Edges) */}
          {edges.map(({ from, to, weight }) => {
            const a = nodeById[from];
            const b = nodeById[to];
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            return (
              <g key={`${from}-${to}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#334155"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <rect
                  x={midX - 16}
                  y={midY - 8}
                  width="32"
                  height="15"
                  rx="4"
                  fill="#0f172a"
                  stroke="#1e293b"
                />
                <text
                  x={midX}
                  y={midY + 3}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {weight}m
                </text>
              </g>
            );
          })}

          {/* Active Shortest Path Glow + Animated Flow */}
          {route.path.length > 1 && (
            <g>
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.35"
                filter="url(#blue-glow)"
              />
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="route-dash"
              />
            </g>
          )}

          {/* Building Nodes */}
          {MAP_NODES.map((node) => {
            const isStart = node.id === startNode;
            const isEnd = node.id === endNode;
            const isOnPath = route.path.includes(node.id);

            let fill = "#1e293b";
            let stroke = "#475569";
            let textFill = "#cbd5e1";

            if (isStart) {
              fill = "#065f46";
              stroke = "#34d399";
              textFill = "#ffffff";
            } else if (isEnd) {
              fill = "#1e3a8a";
              stroke = "#60a5fa";
              textFill = "#ffffff";
            } else if (isOnPath) {
              fill = "#451a03";
              stroke = "#fbbf24";
              textFill = "#fef3c7";
            }

            return (
              <g
                key={node.id}
                onClick={() => handleNodeClick(node.id)}
                className="cursor-pointer transition-opacity hover:opacity-90"
              >
                {(isStart || isEnd) && (
                  <rect
                    x={node.x - 56}
                    y={node.y - 23}
                    width="112"
                    height="46"
                    rx="13"
                    fill="none"
                    stroke={stroke}
                    strokeWidth="2"
                    opacity="0.4"
                  />
                )}
                <rect
                  x={node.x - 50}
                  y={node.y - 18}
                  width="100"
                  height="36"
                  rx="10"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={textFill}
                  fontSize="11.5"
                  fontWeight="700"
                >
                  {node.short}
                </text>
              </g>
            );
          })}

          {/* Corner Compass & Scale */}
          <text
            x="792"
            y="526"
            textAnchor="end"
            fill="#334155"
            fontSize="10"
            fontWeight="600"
            fontFamily="monospace"
          >
            N ↑ • GCET KNOWLEDGE PARK II
          </text>
        </svg>

        {/* Bottom Route Summary Bar */}
        <div className="p-4 bg-slate-950/70 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {route.path.length > 1 ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {route.path.map((id, idx) => (
                  <span key={id} className="flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        idx === 0
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : idx === route.path.length - 1
                            ? "bg-blue-500/15 text-blue-300 border border-blue-500/30"
                            : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      {nodeById[id]?.name}
                    </span>
                    {idx < route.path.length - 1 && (
                      <span className="text-slate-600">→</span>
                    )}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
                <span className="text-slate-300 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                  Distance:{" "}
                  <span className="text-white">{route.totalDistance} m</span>
                </span>
                <span className="flex items-center gap-1.5 text-blue-300 bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20">
                  <Footprints className="w-3.5 h-3.5" />~
                  {route.estimatedMinutes} min walk
                </span>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400">
              {startNode && !endNode
                ? `Start locked at ${nodeById[startNode]?.name}. Now click a destination block on the map.`
                : "Select a start location and destination to compute the shortest campus path."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
