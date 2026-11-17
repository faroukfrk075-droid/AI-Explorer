import { useMemo, useEffect, useState } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    type Node as FlowNode,
    type Edge as FlowEdge,
    MarkerType,
    type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { getTreeLayout } from '../utils/layout';

import type { Node as AppNode, Edge as AppEdge } from '../types';
import { EntityNode } from './EntityNode';
import { GraphLegend } from './GraphLegend';

const nodeTypes = {
    entity: EntityNode,
};

// MiniMap node styling logic
const miniMapNodeColor = (node: FlowNode) => {
    const data = node.data as unknown as AppNode;
    if (data.type === 'Company') return '#3b82f6';
    if (data.type === 'Person') return '#a855f7';
    return '#94a3b8';
};

interface GraphCanvasProps {
    nodes: AppNode[];
    edges: AppEdge[];
    onSelectNode: (node: AppNode) => void;
    onSelectEdge: (edge: AppEdge) => void;
    onNodeFocus: (nodeId: string) => void;
    rootNodeId: string;
}

export function GraphCanvas({ nodes, edges, onSelectNode, onSelectEdge, onNodeFocus, rootNodeId }: GraphCanvasProps) {
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);

    const { nodes: flowNodes, edges: flowEdges } = useMemo(() => {
        const initialNodes: FlowNode[] = nodes.map((node) => ({
            id: node.id,
            position: { x: 0, y: 0 },
            data: { ...node, isRoot: node.id === rootNodeId }, // Pass isRoot to node data
            type: 'entity',
        }));

        // Edge Aesthetic with Professional Polish
        const initialEdges: FlowEdge[] = edges.map((edge) => {
            const targetNode = nodes.find(n => n.id === edge.target);
            const isTargetCompany = targetNode?.type === 'Company';
            const isSourceRoot = edge.source === rootNodeId;

            // Vibrant colors for Company (Blue) and Person (Purple)
            const edgeColor = isTargetCompany ? '#3b82f6' : '#a855f7';

            return {
                id: edge.id,
                source: edge.source,
                target: edge.target,
                label: edge.relationshipType,
                type: 'smoothstep', // Clean "circuit board" connections
                pathOptions: { borderRadius: 24 }, // Rounded 90-degree corners
                animated: isSourceRoot, // Animate edges coming from root for "data flow" feel
                labelStyle: { fill: '#94a3b8', fontWeight: 600, fontSize: 11 },
                labelBgPadding: [8, 4],
                labelBgBorderRadius: 4,
                labelBgStyle: { fill: '#0f172a', fillOpacity: 0.8 },
                style: {
                    stroke: edgeColor,
                    strokeWidth: 2,
                    opacity: 0.8,
                    transition: 'stroke 0.3s, stroke-width 0.3s',
                },
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: edgeColor,
                    width: 15,
                    height: 15,
                },
            };
        });

        // Use the new Tree Layout
        return getTreeLayout(initialNodes, initialEdges, rootNodeId);
    }, [nodes, edges, rootNodeId]);

    // Automation: Fit View when nodes change
    useEffect(() => {
        if (rfInstance && nodes.length > 0) {
            window.requestAnimationFrame(() => {
                rfInstance.fitView({ duration: 800, padding: 0.2 }); // Perfect framing
            });
        }
    }, [rfInstance, nodes, rootNodeId]);

    return (
        <div style={{ width: '100%', height: 'calc(100vh - 100px)' }} className="relative">
            <ReactFlow
                nodes={flowNodes}
                nodeTypes={nodeTypes}
                edges={flowEdges}
                onInit={setRfInstance}
                fitView
                minZoom={0.1}
                maxZoom={1.5}
                colorMode="dark"
                panOnScroll={false}
                onNodeClick={(_, node) => onSelectNode(node.data as unknown as AppNode)}
                onEdgeClick={(_, edge) => {
                    const appEdge = edges.find(e => e.id === edge.id);
                    if (appEdge) onSelectEdge(appEdge);
                }}
                onNodeDoubleClick={(_, node) => onNodeFocus(node.id)}
            >
                <Background color="#1e293b" gap={20} />
                <Controls showInteractive={false} />
                <MiniMap
                    nodeColor={miniMapNodeColor}
                    nodeStrokeWidth={3}
                    zoomable
                    pannable
                    style={{
                        backgroundColor: 'rgba(15, 23, 42, 0.8)',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                />
            </ReactFlow>
            <GraphLegend />
        </div>
    );
}
