import { useState, useMemo, useEffect } from 'react';
import type { Node, Edge, ExplorationDepth } from '../types';
import { getGraphData } from '../services/api';
import { DEFAULT_ROOT_NODE_ID } from '../constants/graph';

export const useGraphManager = () => {
    const [depth, setDepth] = useState<ExplorationDepth>(1);
    const [visibleTypes, setVisibleTypes] = useState<string[]>(['Person', 'Company', 'Entity']);
    const [minConfidence, setMinConfidence] = useState(0);
    const [rootNodeId, setRootNodeId] = useState(DEFAULT_ROOT_NODE_ID);
    const [currentSearchTerm, setCurrentSearchTerm] = useState('');
    const [error, setError] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [hasData, setHasData] = useState(false);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);

    const handleSearch = async (term: string) => {
        // Update current search term if it's new (to avoid infinite loops if called from effect)
        if (term !== currentSearchTerm) {
            setCurrentSearchTerm(term);
        }

        setIsLoading(true);
        setHasData(false);
        setError(null);
        setSelectedNode(null);
        setSelectedEdge(null);
        setIsDetailOpen(false);

        try {
            const { nodes: newNodes, edges: newEdges } = await getGraphData(term, depth);

            setNodes(newNodes);
            setEdges(newEdges);

            // Set the new root node ID to ensure the graph is visible
            if (newNodes.length > 0) {
                setRootNodeId(newNodes[0].id);
            }

            setIsLoading(false);
            setHasData(true);

            // Apply simple fallback logic: select the central node if it respects current filters.
            const firstNode = newNodes[0];
            if (firstNode) {
                const isVisible = visibleTypes.includes(firstNode.type);

                if (isVisible) {
                    setSelectedNode(firstNode);
                    setIsDetailOpen(true);
                }
            }

        } catch (err: any) {
            console.error('Failed to fetch graph data:', err);
            setError(err.message || 'An unexpected error occurred');
            setIsLoading(false);
        }
    };

    // Auto-refresh when depth changes
    useEffect(() => {
        if (currentSearchTerm && !isLoading) {
            handleSearch(currentSearchTerm);
        }
    }, [depth]);

    // Filter Logic
    const { visibleNodes, visibleEdges } = useMemo(() => {
        // 1. Initial Type Filtering
        const filteredNodes = nodes.filter((node) => visibleTypes.includes(node.type));

        // 2. Initial Confidence Filtering + Cascade
        const validNodeIds = new Set(filteredNodes.map((n) => n.id));
        const filteredEdges = edges.filter(
            (edge) =>
                edge.confidence >= minConfidence &&
                validNodeIds.has(edge.source) &&
                validNodeIds.has(edge.target)
        );

        return { visibleNodes: filteredNodes, visibleEdges: filteredEdges };
    }, [nodes, edges, visibleTypes, minConfidence]);

    const handleNodeFocus = (nodeId: string) => {
        setRootNodeId(nodeId);
    };

    const handleResetFocus = () => {
        setRootNodeId(DEFAULT_ROOT_NODE_ID);
    };

    const handleCloseDetails = () => {
        setIsDetailOpen(false);
        setTimeout(() => {
            setSelectedNode(null);
            setSelectedEdge(null);
        }, 300); // Wait for animation
    };

    const handleSelectNode = (node: Node) => {
        setSelectedEdge(null);
        setSelectedNode(node);
        setIsDetailOpen(true);
    };

    const handleSelectEdge = (edge: Edge) => {
        setSelectedNode(null);
        setSelectedEdge(edge);
        setIsDetailOpen(true);
    };

    return {
        depth,
        setDepth,
        visibleTypes,
        setVisibleTypes,
        minConfidence,
        setMinConfidence,
        rootNodeId,
        isLoading,
        hasData,
        error,
        selectedNode,
        selectedEdge,
        isDetailOpen,
        visibleNodes,
        visibleEdges,
        handleSearch,
        handleNodeFocus,
        handleResetFocus,
        handleCloseDetails,
        handleSelectNode,
        handleSelectEdge
    };
};
