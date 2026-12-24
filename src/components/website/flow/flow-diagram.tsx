"use client";

import { useEffect, useMemo, useState } from "react";
import { Background, Handle, MarkerType, Position, ReactFlow, type Edge, type Node, type NodeProps } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, useReducedMotion } from "motion/react";
import { Check, FileText, MessageSquare, Plug, ShieldCheck } from "lucide-react";

type Step = { title: string; body: string };
type StepData = { index: number; title: string; body: string; vertical: boolean; reduce: boolean; last: boolean };

const ICONS = [MessageSquare, Plug, FileText, ShieldCheck, Check];

function StepNode({ data }: NodeProps<Node<StepData>>) {
  const Icon = ICONS[Math.min(data.index, ICONS.length - 1)];
  const target = data.vertical ? Position.Top : Position.Left;
  const source = data.vertical ? Position.Bottom : Position.Right;
  return (
    <motion.div
      initial={data.reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: data.index * 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="h-48 w-52 rounded-2xl border border-border bg-surface p-4 text-left shadow-[0_8px_30px_-12px_rgb(0_0_0/0.8)]"
    >
      {data.index > 0 && <Handle type="target" position={target} isConnectable={false} className="!size-2 !border-0 !bg-accent" />}
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-black/40 text-white"><Icon size={17} aria-hidden /></span>
        <span className="text-xs tabular-nums text-accent-text">Step {data.index + 1}</span>
      </div>
      <p className="mt-3 text-base font-semibold leading-snug tracking-tight">{data.title}</p>
      <p className="mt-1.5 text-sm leading-snug text-muted">{data.body}</p>
      {!data.last && <Handle type="source" position={source} isConnectable={false} className="!size-2 !border-0 !bg-accent" />}
    </motion.div>
  );
}

const nodeTypes = { step: StepNode };

// Dark theme through React Flow's CSS variables. The "React Flow" attribution stays visible, as its licence asks.
const THEME = {
  "--xy-background-color": "transparent",
  "--xy-attribution-background-color": "rgb(0 0 0 / 0.55)",
  "--xy-edge-stroke": "#ED2830",
} as React.CSSProperties;

/** Interactive-looking, read-only diagram of a request's journey, built with React Flow (xyflow, MIT). */
export default function FlowDiagram({ steps }: { steps: Step[] }) {
  const reduce = !!useReducedMotion();
  const [vertical, setVertical] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setVertical(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const { nodes, edges } = useMemo(() => {
    const GAP_X = 252, GAP_Y = 250;
    const nodes: Node<StepData>[] = steps.map((s, i) => ({
      id: `s${i}`,
      type: "step",
      position: vertical ? { x: 0, y: i * GAP_Y } : { x: i * GAP_X, y: 0 },
      data: { index: i, title: s.title, body: s.body, vertical, reduce, last: i === steps.length - 1 },
      draggable: false, selectable: false, connectable: false, focusable: false,
    }));
    const edges: Edge[] = steps.slice(1).map((_, i) => ({
      id: `e${i}`,
      source: `s${i}`,
      target: `s${i + 1}`,
      type: "smoothstep",
      animated: !reduce,
      focusable: false,
      style: { stroke: "#ED2830", strokeWidth: 1.75 },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#ED2830", width: 18, height: 18 },
    }));
    return { nodes, edges };
  }, [steps, vertical, reduce]);

  return (
    <div className="h-full w-full overflow-hidden rounded-3xl border border-border bg-surface/40">
      <ReactFlow
        key={vertical ? "v" : "h"}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        style={THEME}
        fitView
        fitViewOptions={{ padding: "28px" }}
        onInit={(rf) => { setTimeout(() => rf.fitView({ padding: "28px" }), 80); }}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        panOnDrag={false}
        panOnScroll={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        minZoom={0.2}
      >
        <Background gap={24} size={1} color="#262626" />
      </ReactFlow>
    </div>
  );
}
