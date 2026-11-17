import dagre from 'dagre';
import type { Node, Edge } from '@xyflow/react';
import { Position } from '@xyflow/react';

/**
 * Calculates a Vertical Tree Hierarchy layout using Dagre.
 * Direction: Top to Bottom (TB)
 */
export const getTreeLayout = (nodes: Node[], edges: Edge[], rootNodeId?: string) => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    // 1. Set Global Layout Config for Perfect Symmetry
    dagreGraph.setGraph({
        rankdir: 'TB', // Top to Bottom
        ranker: 'tight-tree', // Keep nodes closer to parents
        nodesep: 250,  // Increased horizontal gap
        ranksep: 200,  // Deep vertical gap
        // Removed align: 'DL' for default center-weighted balancing
    });

    // 2. Add Nodes with Strict Dimensions
    const NODE_WIDTH = 240;
    const NODE_HEIGHT = 120;
    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, {
            width: NODE_WIDTH,
            height: NODE_HEIGHT,
        });
    });

    // If a root id was provided, add a tiny dummy root so dagre treats it as the top-most rank
    if (rootNodeId) {
        const DUMMY_ROOT_ID = '__DUMMY_ROOT__';
        dagreGraph.setNode(DUMMY_ROOT_ID, { width: 1, height: 1 });
        dagreGraph.setEdge(DUMMY_ROOT_ID, rootNodeId);
    }

    // 3. Add Edges
    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    // 4. Compute Layout
    dagre.layout(dagreGraph);

    // 5. Apply computed positions to nodes
    const layoutedNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);

        return {
            ...node,
            targetPosition: Position.Top,
            sourcePosition: Position.Bottom,
            position: {
                x: nodeWithPosition.x - (NODE_WIDTH / 2), // Precise centering
                y: nodeWithPosition.y - (NODE_HEIGHT / 2),
            },
        };
    });

    return { nodes: layoutedNodes, edges };
};
