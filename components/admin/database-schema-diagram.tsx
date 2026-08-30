"use client";

import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { Database, KeyRound } from "lucide-react";
import { useMemo } from "react";

import type {
  AdminDatabaseForeignKey,
  AdminDatabaseSchema,
  AdminDatabaseTable,
} from "@/lib/admin/types";

import "@xyflow/react/dist/style.css";

type ErdNodeData = AdminDatabaseTable & {
  foreignKeyColumns: string[];
  [key: string]: unknown;
};
type ErdFlowNode = Node<ErdNodeData, "table">;

const HIDDEN_HANDLE_CLASS = "!h-px !w-px !border-0 !bg-transparent !opacity-0";

function tableId(tableName: string) {
  return `table:${tableName}`;
}

function DatabaseTableNode({ data, selected }: NodeProps<ErdFlowNode>) {
  const foreignKeyColumns = new Set(data.foreignKeyColumns);

  return (
    <article
      className={`w-[260px] overflow-hidden rounded-xl border bg-white shadow-sm transition ${
        selected
          ? "border-blue-500 shadow-md ring-2 ring-blue-100"
          : "border-slate-200"
      }`}
    >
      <Handle className={HIDDEN_HANDLE_CLASS} position={Position.Left} type="target" />
      <header className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
        <Database aria-hidden="true" className="size-4 text-blue-600" />
        <h2 className="min-w-0 truncate text-sm font-bold text-slate-950">{data.name}</h2>
      </header>
      <ul className="divide-y divide-slate-100">
        {data.columns.map((column) => (
          <li
            className="flex min-w-0 items-center gap-2 px-3 py-1.5 text-xs"
            key={column.name}
          >
            {column.primaryKey || foreignKeyColumns.has(column.name) ? (
              <KeyRound
                aria-label={column.primaryKey ? "기본 키" : "외래 키"}
                className={`size-3 shrink-0 ${
                  column.primaryKey ? "text-amber-500" : "text-blue-500"
                }`}
              />
            ) : (
              <span aria-hidden="true" className="size-3 shrink-0" />
            )}
            <span className="min-w-0 flex-1 truncate font-medium text-slate-800">
              {column.name}
            </span>
            <span className="shrink-0 text-slate-500">{column.dataType}</span>
            {!column.nullable && <span className="shrink-0 text-slate-400">NN</span>}
          </li>
        ))}
      </ul>
      <Handle className={HIDDEN_HANDLE_CLASS} position={Position.Right} type="source" />
    </article>
  );
}

const NODE_TYPES = { table: DatabaseTableNode };

function toNodes(
  tables: AdminDatabaseTable[],
  foreignKeys: AdminDatabaseForeignKey[],
): ErdFlowNode[] {
  const foreignKeysByTable = new Map<string, string[]>();
  for (const foreignKey of foreignKeys) {
    const columns = foreignKeysByTable.get(foreignKey.sourceTable) ?? [];
    columns.push(foreignKey.sourceColumn);
    foreignKeysByTable.set(foreignKey.sourceTable, columns);
  }

  const columnCount = Math.max(1, Math.ceil(Math.sqrt(tables.length)));
  return tables.map((table, index) => ({
    id: tableId(table.name),
    type: "table",
    position: {
      x: (index % columnCount) * 320,
      y: Math.floor(index / columnCount) * 360,
    },
    data: {
      ...table,
      foreignKeyColumns: foreignKeysByTable.get(table.name) ?? [],
    },
  }));
}

function toEdges(foreignKeys: AdminDatabaseForeignKey[]): Edge[] {
  return foreignKeys.map((foreignKey, index) => ({
    id: `${foreignKey.name}-${index}`,
    source: tableId(foreignKey.sourceTable),
    target: tableId(foreignKey.targetTable),
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, color: "#2563eb" },
    style: { stroke: "#2563eb", strokeWidth: 1.4 },
  }));
}

export function DatabaseSchemaDiagram({ schema }: { schema: AdminDatabaseSchema }) {
  const nodes = useMemo(
    () => toNodes(schema.tables, schema.foreignKeys),
    [schema.foreignKeys, schema.tables],
  );
  const edges = useMemo(() => toEdges(schema.foreignKeys), [schema.foreignKeys]);

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4 max-md:p-3">
      <header>
        <h1 className="text-2xl font-bold text-slate-950">ERD</h1>
      </header>

      <div className="min-h-[720px] flex-1 overflow-hidden bg-white">
        <div className="h-full min-h-[720px] min-w-0">
          <ReactFlow
            colorMode="light"
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.08, minZoom: 0.2, maxZoom: 1 }}
            maxZoom={1.5}
            minZoom={0.15}
            nodes={nodes}
            nodesConnectable={false}
            nodeTypes={NODE_TYPES}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#cbd5e1" gap={24} size={1} />
            <Controls className="!overflow-hidden !rounded-lg !border !border-slate-200 !shadow-sm" position="top-right" />
          </ReactFlow>
        </div>
      </div>
    </section>
  );
}
