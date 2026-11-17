import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Linkedin, Twitter, ExternalLink, XCircle, ArrowRight, Share2, Shield, Network } from 'lucide-react';
import type { Node, Edge } from '../types';

import { HistoryTab } from './HistoryTab';

interface DetailPanelProps {
    isOpen: boolean;
    onClose: () => void;
    node: Node | null;
    edge: Edge | null;
    nodes: Node[];
    onReCenter?: (nodeId: string) => void;
    onSearch?: (term: string) => void;
}

export const DetailPanel: React.FC<DetailPanelProps> = ({ isOpen, onClose, node, edge, nodes, onReCenter, onSearch }) => {
    // Resolve source and target for edge view
    const sourceNode = edge ? nodes.find(n => n.id === edge.source) : null;
    const targetNode = edge ? nodes.find(n => n.id === edge.target) : null;

    // Tab State
    const [activeTab, setActiveTab] = React.useState<'intelligence' | 'history'>('intelligence');

    // Reset to intelligence tab when a node/edge is selected
    React.useEffect(() => {
        if (node || edge) {
            setActiveTab('intelligence');
        }
    }, [node, edge]);

    // Handle History Selection
    const handleHistorySelect = (term: string) => {
        if (onSearch) {
            onSearch(term);
        }
    };

    // Determine which sources to show
    const displaySources = node?.sources && node.sources.length > 0
        ? node.sources.map(s => ({ platform: s.title, url: s.url }))
        : (edge?.evidence ? [{ platform: 'Wikidata / Wikipedia', url: '#' }] : []);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ x: "100%", opacity: 0.5 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: "100%", opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="fixed top-[73px] right-0 bottom-0 w-96 bg-slate-900/80 backdrop-blur-xl border-l border-white/10 shadow-2xl z-20 flex flex-col"
                    style={{
                        boxShadow: "-10px 0 30px rgba(0,0,0,0.5)"
                    }}
                >
                    {/* Gradient "Pop" Border Line */}
                    <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-blue-500/50 to-transparent"></div>

                    {/* Header with Tabs */}
                    <div className="flex flex-col border-b border-white/5 bg-white/5 backdrop-blur-md shrink-0">
                        <div className="flex justify-between items-center p-5 pb-2">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                    {edge ? <Share2 className="h-4 w-4 text-blue-400" /> : <Shield className="h-4 w-4 text-purple-400" />}
                                </div>
                                <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-slate-400">
                                    Graph Intelligence
                                </h2>
                            </div>
                            <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg text-slate-500 hover:text-white transition-all group">
                                <XCircle className="h-5 w-5 group-active:scale-95 transition-transform" />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex px-5 gap-6">
                            <button
                                onClick={() => setActiveTab('intelligence')}
                                className={`text-sm font-medium pb-3 border-b-2 transition-colors relative ${activeTab === 'intelligence'
                                        ? 'text-white border-blue-500'
                                        : 'text-slate-500 border-transparent hover:text-slate-300'
                                    }`}
                            >
                                Intelligence
                                {activeTab === 'intelligence' && (
                                    <motion.div layoutId="tab-indicator" className="absolute bottom-[-2px] left-0 right-0 h-0.5 bg-blue-500" />
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`text-sm font-medium pb-3 border-b-2 transition-colors relative ${activeTab === 'history'
                                        ? 'text-white border-purple-500'
                                        : 'text-slate-500 border-transparent hover:text-slate-300'
                                    }`}
                            >
                                Vault History
                                {activeTab === 'history' && (
                                    <motion.div layoutId="tab-indicator" className="absolute bottom-[-2px] left-0 right-0 h-0.5 bg-purple-500" />
                                )}
                            </button>
                        </div>
                    </div>


                    <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                        <AnimatePresence mode="wait">
                            {activeTab === 'history' ? (
                                <motion.div
                                    key="history"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <HistoryTab onSelect={handleHistorySelect} />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="intelligence"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {edge ? (
                                        /* Relationship View */
                                        <div className="space-y-8">
                                            <div className="flex flex-col items-center text-center space-y-6">
                                                <div className="flex items-center justify-center gap-4 w-full">
                                                    {/* Source */}
                                                    <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => sourceNode && onReCenter && onReCenter(sourceNode.id)}>
                                                        <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden relative group-hover:border-blue-500/50 transition-colors">
                                                            {sourceNode?.avatar ? (
                                                                <img src={sourceNode.avatar} className="w-full h-full object-cover" alt="" />
                                                            ) : (
                                                                <span className="text-lg font-bold text-slate-500">{sourceNode?.label.charAt(0)}</span>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] font-medium text-slate-400 max-w-[80px] truncate group-hover:text-blue-400 transition-colors">{sourceNode?.label}</span>
                                                    </div>

                                                    {/* Arrow */}
                                                    <div className="flex flex-col items-center gap-1">
                                                        <span className="text-[9px] uppercase font-bold text-blue-500 tracking-wider bg-blue-500/10 px-2 py-0.5 rounded-full">
                                                            {edge.relationshipType}
                                                        </span>
                                                        <div className="h-px w-12 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
                                                        <ArrowRight className="h-4 w-4 text-slate-600" />
                                                    </div>

                                                    {/* Target */}
                                                    <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => targetNode && onReCenter && onReCenter(targetNode.id)}>
                                                        <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden relative group-hover:border-purple-500/50 transition-colors">
                                                            {targetNode?.avatar ? (
                                                                <img src={targetNode.avatar} className="w-full h-full object-cover" alt="" />
                                                            ) : (
                                                                <span className="text-lg font-bold text-slate-500">{targetNode?.label.charAt(0)}</span>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] font-medium text-slate-400 max-w-[80px] truncate group-hover:text-purple-400 transition-colors">{targetNode?.label}</span>
                                                    </div>
                                                </div>

                                                <div className="p-4 rounded-xl bg-slate-950/50 border border-white/5 text-left w-full">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Confidence</span>
                                                        <span className="text-xs font-mono font-bold text-green-400">{Math.round(edge.confidence * 100)}%</span>
                                                    </div>
                                                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                                                        <div className="h-full bg-green-500" style={{ width: `${edge.confidence * 100}%` }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : node ? (
                                        /* Entity View */
                                        <div className="space-y-6">
                                            {/* Entity Header */}
                                            <div className="flex flex-col items-center text-center">
                                                <div className={`relative w-28 h-28 rounded-full p-1 mb-4 ${node.type === 'Person'
                                                    ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500'
                                                    : 'bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500'
                                                    }`}>
                                                    <div className="w-full h-full rounded-full bg-slate-900 border-4 border-slate-900 overflow-hidden relative">
                                                        {node.avatar ? (
                                                            <img src={node.avatar} alt={node.label} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-3xl font-bold text-slate-600">
                                                                {node.label.charAt(0)}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {/* Type Badge */}
                                                    <div className={`absolute -bottom-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-lg ${node.type === 'Person'
                                                        ? 'bg-slate-900 text-purple-400 border-purple-500/50'
                                                        : 'bg-slate-900 text-blue-400 border-blue-500/50'
                                                        }`}>
                                                        {node.type}
                                                    </div>
                                                </div>

                                                <h3 className="text-2xl font-bold text-white tracking-tight mb-2">{node.label}</h3>

                                                {/* Re-center Action */}
                                                {onReCenter && (
                                                    <button
                                                        onClick={() => onReCenter(node.id)}
                                                        className="group flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-xs font-semibold transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] active:scale-95"
                                                    >
                                                        <Network className="h-4 w-4" />
                                                        <span>Re-center Graph</span>
                                                    </button>
                                                )}
                                            </div>

                                            {/* Social Links */}
                                            {node.primaryLinks && (
                                                <div className="flex items-center justify-center gap-2">
                                                    {node.primaryLinks.website && (
                                                        <a href={node.primaryLinks.website} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-800 hover:bg-blue-500/20 text-slate-400 hover:text-blue-400 transition-colors">
                                                            <Globe className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {node.primaryLinks.linkedin && (
                                                        <a href={node.primaryLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-800 hover:bg-[#0077b5]/20 text-slate-400 hover:text-[#0077b5] transition-colors">
                                                            <Linkedin className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {node.primaryLinks.twitter && (
                                                        <a href={node.primaryLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-800 hover:bg-sky-500/20 text-slate-400 hover:text-sky-500 transition-colors">
                                                            <Twitter className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                </div>
                                            )}

                                            {/* Summary */}
                                            {node.description && (
                                                <div className="relative p-4 rounded-xl bg-white/5 border border-white/5">
                                                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-500 to-purple-500 rounded-l-xl opacity-50"></div>
                                                    <p className="text-xs text-slate-300 leading-relaxed italic">
                                                        "{node.description}"
                                                    </p>
                                                </div>
                                            )}

                                            {/* Intelligence Sources */}
                                            <div className="space-y-3 pt-4 border-t border-white/5">
                                                <div className="flex items-center gap-2 pb-2">
                                                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Validated Sources</h4>
                                                    <div className="h-px bg-white/5 flex-1"></div>
                                                </div>

                                                {displaySources.length > 0 ? (
                                                    <ul className="grid grid-cols-1 gap-2">
                                                        {displaySources.map((item, idx) => (
                                                            <li key={idx}>
                                                                <a href={item.url} target="_blank" rel="noopener noreferrer"
                                                                    className="flex items-center justify-between p-3 rounded-lg bg-slate-950/30 border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/5 group transition-all">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                                                        <span className="text-xs font-medium text-slate-400 group-hover:text-blue-400 transition-colors truncate max-w-[150px]">
                                                                            {item.platform}
                                                                        </span>
                                                                    </div>
                                                                    <ExternalLink className="h-3 w-3 text-slate-600 group-hover:text-blue-400 transition-colors" />
                                                                </a>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <div className="text-center py-4 border border-dashed border-slate-800 rounded-xl">
                                                        <span className="text-xs text-slate-600">No public sources indexed.</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                                            <Network className="h-12 w-12 mb-4" />
                                            <p className="text-sm">Select a node to view intelligence</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
