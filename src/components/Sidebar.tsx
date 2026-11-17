import React from 'react';
import { Zap, RefreshCw } from 'lucide-react';
import { SidebarHistory } from './SidebarHistory';
import type { ExplorationDepth } from '../types';

interface SidebarProps {
    depth: number;
    setDepth: (depth: any) => void;
    minConfidence: number;
    setMinConfidence: (confidence: number) => void;
    visibleTypes: string[];
    setVisibleTypes: (types: string[] | ((prev: string[]) => string[])) => void;
    rootNodeId: string;
    onResetFocus: () => void;
    onSearch?: (term: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    depth,
    setDepth,
    minConfidence,
    setMinConfidence,
    visibleTypes,
    setVisibleTypes,
    rootNodeId,
    onResetFocus,
    onSearch
}) => {
    const handleTypeToggle = (type: string) => {
        if (visibleTypes.includes(type)) {
            setVisibleTypes(visibleTypes.filter(t => t !== type));
        } else {
            setVisibleTypes([...visibleTypes, type]);
        }
    };

    return (
        <aside className="w-64 bg-slate-900 border-r border-white/10 flex flex-col p-4 gap-6 h-full text-slate-200">
            {/* Exploration Depth */}
            <section>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Exploration Depth</h3>
                <div className="flex bg-slate-950 rounded-lg p-1 border border-white/5">
                    {[1, 2, 3].map((d) => (
                        <button
                            key={d}
                            onClick={() => setDepth(d as ExplorationDepth)}
                            className={`flex-1 py-1.5 text-sm rounded-md transition-all ${depth === d
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                }`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </section>

            {/* Confidence Filter */}
            <section>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Min Confidence</h3>
                    <span className="text-xs font-mono text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded">
                        {Math.round(minConfidence * 100)}%
                    </span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={minConfidence}
                    onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
            </section>

            {/* Entity Types */}
            <section>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Entity Types</h3>
                <div className="flex flex-col gap-2">
                    {['Person', 'Company'].map((type) => (
                        <label key={type} className="flex items-center gap-3 group cursor-pointer">
                            <div className="relative flex items-center">
                                <input
                                    type="checkbox"
                                    checked={visibleTypes.includes(type)}
                                    onChange={() => handleTypeToggle(type)}
                                    className="peer h-4 w-4 appearance-none rounded border border-white/20 bg-slate-800 transition-all checked:bg-blue-600 checked:border-blue-600 cursor-pointer"
                                />
                                <svg
                                    className="absolute left-0 top-0 h-4 w-4 pointer-events-none stroke-white fill-none opacity-0 peer-checked:opacity-100 transition-opacity"
                                    viewBox="0 0 24 24"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-slate-400 group-hover:text-slate-200 transition-colors">
                                {type === 'Person' ? 'Show People' : 'Show Companies'}
                            </span>
                        </label>
                    ))}
                </div>
            </section>

            {/* Focus Controls */}
            <div className="space-y-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <Zap className="h-4 w-4 text-blue-500" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Focus Mode</h3>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/50 border border-white/5 space-y-3">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                        <span>Current Focus</span>
                        <span className="font-mono text-blue-400">ID: {rootNodeId.substring(0, 8)}...</span>
                    </div>

                    <button
                        onClick={onResetFocus}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                    >
                        <RefreshCw className="h-3 w-3" />
                        Reset View
                    </button>
                    <p className="text-[10px] text-slate-500 text-center">
                        Click any node in graph to re-center
                    </p>
                </div>
            </div>

            {/* Vault History - Bottom Sidebar */}
            {onSearch && <SidebarHistory onSelect={onSearch} />}

            <div className="mt-auto pt-6 border-t border-white/5">
                <div className="p-3 bg-slate-950 rounded-lg border border-white/5 flex items-center gap-3">
                    <div className="relative">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 animate-ping" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Live</span>
                </div>
            </div>
        </aside>
    );
};
