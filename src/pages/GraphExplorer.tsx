import { useOutletContext } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { MainContent } from '../components/MainContent';
import { DetailPanel } from '../components/DetailPanel';
import { GraphCanvas } from '../components/GraphCanvas';

export const GraphExplorer = () => {
    const {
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
        handleNodeFocus,
        handleResetFocus,
        handleCloseDetails,
        handleSelectNode,
        handleSelectEdge,
        handleSearch
    } = useOutletContext<any>();

    return (
        <div className="flex h-full overflow-hidden relative">
            <Sidebar
                depth={depth}
                setDepth={setDepth}
                minConfidence={minConfidence}
                setMinConfidence={setMinConfidence}
                visibleTypes={visibleTypes}
                setVisibleTypes={setVisibleTypes}
                rootNodeId={rootNodeId}
                onResetFocus={handleResetFocus}
                onSearch={handleSearch}
            />

            <MainContent isLoading={isLoading} hasData={hasData} error={error}>
                {hasData && (
                    <GraphCanvas
                        nodes={visibleNodes}
                        edges={visibleEdges}
                        onSelectNode={handleSelectNode}
                        onSelectEdge={handleSelectEdge}
                        onNodeFocus={handleNodeFocus}
                        rootNodeId={rootNodeId}
                    />
                )}
                {!hasData && !isLoading && (
                    <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-border rounded-xl bg-surface/30">
                        <div className="text-center p-8">
                            <p className="text-lg font-medium text-text mb-2">Graph Visualization Area</p>
                            <p className="text-sm text-subtext">Search to view relationship graph.</p>
                        </div>
                    </div>
                )}
            </MainContent>

            <DetailPanel
                isOpen={isDetailOpen}
                onClose={handleCloseDetails}
                node={selectedNode}
                edge={selectedEdge}
                nodes={visibleNodes}
                onReCenter={handleSearch}
                onSearch={handleSearch}
            />
        </div>
    );
};

