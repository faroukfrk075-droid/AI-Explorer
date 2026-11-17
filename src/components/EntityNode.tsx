import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node as FlowNode } from '@xyflow/react';
import type { Node as AppNode } from '../types';

type CustomEntityNode = FlowNode<AppNode & { isRoot?: boolean } & Record<string, unknown>>;

export const EntityNode = memo(({ data, isConnectable }: NodeProps<CustomEntityNode>) => {
    const isPerson = data.type === 'Person';
    const isRoot = data.isRoot;

    // Determine link count from edges (rough estimate or real data if available)
    // Note: React Flow passes 'data' but not edge info directly unless injected. 
    // Assuming 'linkCount' might be added to data later, or we standardise mocks.
    // For now, let's look for a temporary data field or default.
    const linkCount = (data as any).linkCount || (isRoot ? '∞' : Math.floor(Math.random() * 8) + 1);

    // Style Configurations
    const borderColor = isPerson ? 'border-purple-500' : 'border-blue-500';
    const shadowColor = isPerson ? 'shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'shadow-[0_0_15px_rgba(59,130,246,0.4)]';

    return (
        <div className={`
            relative w-[280px] h-[100px] bg-slate-950 
            border-2 ${borderColor} ${shadowColor}
            flex items-center gap-5 px-5
            hover:brightness-110 hover:-translate-y-1 transition-all duration-300 ease-out
            group
        `}>
            {/* Handles: Small dots blending into the design */}
            <Handle
                type="target"
                position={Position.Top}
                className="!w-2 !h-2 !bg-slate-500 !-top-1.5 !border-none"
                isConnectable={isConnectable}
            />

            {/* Avatar Section: The "Gold Ring" */}
            <div className="relative shrink-0">
                <div className="w-[68px] h-[68px] rounded-full border-2 border-yellow-500/80 p-0.5 flex items-center justify-center bg-slate-900 shadow-lg shadow-yellow-500/20">
                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-800">
                        {data.avatar ? (
                            <img
                                src={data.avatar}
                                alt={data.label}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-xl">
                                {data.label.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="flex flex-col justify-center min-w-0">
                <h3 className="text-lg font-bold text-white leading-tight truncate pr-2">
                    {data.label}
                </h3>
                <span className="text-sm text-slate-400 font-medium">
                    {data.type.toUpperCase()}
                </span>
            </div>

            {/* Badges */}
            {isRoot && (
                <div className="absolute top-2 right-2 bg-slate-900 border border-slate-700 text-[9px] font-bold text-white px-1.5 py-0.5 rounded tracking-wider shadow-sm">
                    CENTER
                </div>
            )}

            <div className="absolute bottom-2 right-2 text-[10px] font-mono text-slate-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                {linkCount} LINKS
            </div>

            <Handle
                type="source"
                position={Position.Bottom}
                className="!w-2 !h-2 !bg-slate-500 !-bottom-1.5 !border-none"
                isConnectable={isConnectable}
            />
        </div>
    );
});
