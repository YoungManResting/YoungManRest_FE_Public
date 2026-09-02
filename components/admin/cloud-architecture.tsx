"use client";

import {
  Background,
  BaseEdge,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  Activity,
  Boxes,
  Cloud,
  Database,
  Globe2,
  HardDrive,
  Network,
  Router,
  Server,
  UserRound,
} from "lucide-react";
import { useMemo } from "react";

import "@xyflow/react/dist/style.css";

type CloudProvider = "aws" | "oci" | "shared";
type CloudNodeKind =
  | "boundary"
  | "cache"
  | "cdn"
  | "compute"
  | "container"
  | "database"
  | "dns"
  | "external"
  | "load-balancer"
  | "network"
  | "observability"
  | "storage";

type CloudNodeRecord = {
  id: string;
  kind: CloudNodeKind;
  provider: CloudProvider;
  label: string;
  subtitle: string;
  status?: string;
  position: { x: number; y: number };
  size?: { width: number; height: number };
  details?: Record<string, string>;
};

type CloudEdgeRecord = {
  id: string;
  source: string;
  target: string;
  label?: string;
  status?: string;
};

export type CloudTopology = {
  snapshotAt: string;
  title: string;
  description: string;
  nodes: CloudNodeRecord[];
  edges: CloudEdgeRecord[];
};

type CloudNodeData = CloudNodeRecord & { [key: string]: unknown };
type CloudFlowNode = Node<CloudNodeData, "cloud">;

const KIND_ICONS = {
  cache: HardDrive,
  cdn: Cloud,
  compute: Server,
  container: Boxes,
  database: Database,
  dns: Globe2,
  external: UserRound,
  "load-balancer": Router,
  network: Network,
  observability: Activity,
  storage: HardDrive,
} satisfies Record<Exclude<CloudNodeKind, "boundary">, typeof Cloud>;

const PROVIDER_LABELS: Record<CloudProvider, string> = {
  aws: "AWS",
  oci: "OCI",
  shared: "EXT",
};
function AlbBusEdge({ markerEnd, sourceX, sourceY, style, targetX, targetY }: EdgeProps) {
  const availableWidth = Math.max(targetX - sourceX, 0);
  const busX = sourceX + Math.min(48, Math.max(28, availableWidth / 2));
  const path = `M ${sourceX},${sourceY} L ${busX},${sourceY} L ${busX},${targetY} L ${targetX},${targetY}`;

  return <BaseEdge markerEnd={markerEnd} path={path} style={style} />;
}

function CloudResourceNode({ data, selected }: NodeProps<CloudFlowNode>) {
  if (data.kind === "boundary") {
    return (
      <div
        className={`h-full w-full rounded-2xl border-2 border-dashed p-5 ${
          data.provider === "oci"
            ? "border-red-200"
            : "border-orange-200"
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className={`rounded-md px-2 py-1 text-xs font-bold ${
              data.provider === "oci"
                ? "bg-red-600 text-white"
                : "bg-orange-500 text-slate-950"
            }`}
          >
            {PROVIDER_LABELS[data.provider]}
          </span>
          {data.label ? <strong className="text-base font-bold text-slate-900">{data.label}</strong> : null}
          {data.subtitle ? <span className="text-sm text-slate-500">{data.subtitle}</span> : null}
        </div>
      </div>
    );
  }

  if (data.kind === "external") {
    return (
      <div aria-label="사용자" className="relative flex h-16 w-16 items-center justify-center">
        <div className="flex size-9 items-center justify-center rounded-full bg-slate-950 text-white">
          <UserRound aria-hidden="true" size={18} strokeWidth={1.8} />
        </div>
        <span className="absolute bottom-0 text-xs font-bold tracking-wide text-slate-700">USER</span>
        <Handle
          className="!h-px !w-px !border-0 !bg-transparent !opacity-0"
          position={Position.Right}
          type="source"
        />
      </div>
    );
  }

  const Icon = KIND_ICONS[data.kind];

  return (
    <article
      className={`w-[220px] rounded-xl border bg-white p-3.5 shadow-sm transition ${
        selected
          ? "border-blue-500 shadow-md ring-2 ring-blue-100"
          : "border-slate-200"
      }`}
    >
      <Handle
        className="!h-px !w-px !border-0 !bg-transparent !opacity-0"
        position={Position.Left}
        type="target"
      />
      <div className="flex items-start gap-3">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
            data.provider === "oci"
              ? "bg-red-50 text-red-600"
              : data.provider === "aws"
                ? "bg-orange-50 text-orange-600"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-slate-900">{data.label}</h3>
          <p className="mt-0.5 truncate text-xs leading-5 text-slate-500">{data.subtitle}</p>
        </div>
      </div>
      <Handle
        className="!h-px !w-px !border-0 !bg-transparent !opacity-0"
        position={Position.Right}
        type="source"
      />
    </article>
  );
}

const NODE_TYPES = { cloud: CloudResourceNode };
const EDGE_TYPES = { albBus: AlbBusEdge };

function toFlowNodes(records: CloudNodeRecord[]): CloudFlowNode[] {
  return records.map((record) => ({
    id: record.id,
    type: "cloud",
    position: record.position,
    data: record,
    draggable: record.kind !== "boundary",
    selectable: record.kind !== "boundary",
    zIndex: record.kind === "boundary" ? -1 : 2,
    style: record.size
      ? { width: record.size.width, height: record.size.height }
      : undefined,
  }));
}

function toFlowEdges(records: CloudEdgeRecord[]): Edge[] {
  return records.map((record) => {
    return {
      id: record.id,
      source: record.source,
      target: record.target,
      label: record.label,
      type: record.source === "shared-alb" ? "albBus" : "smoothstep",
      pathOptions: { borderRadius: 0, offset: 32 },
      animated: true,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 16,
        height: 16,
        color: "#0f172a",
      },
      style: {
        stroke: "#0f172a",
        strokeDasharray: "5 5",
        strokeWidth: 1.4,
        opacity: 1,
      },
      labelStyle: { fill: "#475569", fontSize: 12, fontWeight: 700 },
      labelBgStyle: { fill: "#ffffff", fillOpacity: 0.98 },
      labelBgPadding: [5, 3] as [number, number],
      labelBgBorderRadius: 4,
    };
  });
}

export function CloudArchitecture({ topology }: { topology: CloudTopology }) {
  const nodes = useMemo(() => toFlowNodes(topology.nodes), [topology.nodes]);
  const edges = useMemo(() => toFlowEdges(topology.edges), [topology.edges]);

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4 max-md:p-3">
      <header>
        <h1 className="text-2xl font-bold text-slate-950">클라우드 아키텍처</h1>
      </header>

      <div className="min-h-[720px] flex-1 overflow-hidden bg-white">
        <div className="h-full min-h-[720px] min-w-0">
          <ReactFlow
            colorMode="light"
            edges={edges}
            edgeTypes={EDGE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.08, minZoom: 0.35, maxZoom: 1 }}
            maxZoom={1.5}
            minZoom={0.25}
            nodes={nodes}
            nodeTypes={NODE_TYPES}
            nodesConnectable={false}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#cbd5e1" gap={24} size={1} />
            <Controls
              className="!overflow-hidden !rounded-lg !border !border-slate-200 !shadow-sm"
              position="top-right"
            />
          </ReactFlow>
        </div>
      </div>
    </section>
  );
}
