import React from 'react';
import { motion } from 'framer-motion';

const nodes = [
    { id: 1, x: 50, y: 50, color: 'bg-blue-500' },
    { id: 2, x: 150, y: 80, color: 'bg-violet-500' },
    { id: 3, x: 250, y: 50, color: 'bg-emerald-500' },
    { id: 4, x: 100, y: 150, color: 'bg-rose-500' },
    { id: 5, x: 200, y: 180, color: 'bg-amber-500' },
];

const edges = [
    { from: 1, to: 2 },
    { from: 2, to: 3 },
    { from: 2, to: 4 },
    { from: 2, to: 5 },
    { from: 4, to: 5 },
];

export const MiniGraph: React.FC = () => {
    return (
        <section className="py-24 bg-slate-900 overflow-hidden relative">
            <div className="absolute inset-0 bg-slate-950/80" />

            <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-12">
                <div className="md:w-1/2">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                        See the connections that matter.
                    </h2>
                    <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                        Our interactive graph explorer lets you navigate through thousands of data points with ease. Filter, search, and discover hidden relationships in real-time.
                    </p>
                    <div className="flex gap-4">
                        <div className="px-4 py-2 bg-slate-800 rounded-lg border border-slate-700 text-slate-300 text-sm">
                            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block mr-2" />
                            People
                        </div>
                        <div className="px-4 py-2 bg-slate-800 rounded-lg border border-slate-700 text-slate-300 text-sm">
                            <span className="w-2 h-2 rounded-full bg-violet-500 inline-block mr-2" />
                            Companies
                        </div>
                    </div>
                </div>

                <div className="md:w-1/2 flex justify-center">
                    <div className="relative w-full max-w-md aspect-square bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl p-8 overflow-hidden">
                        {/* Connecting Lines */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                            {edges.map((edge, i) => {
                                const fromNode = nodes.find(n => n.id === edge.from)!;
                                const toNode = nodes.find(n => n.id === edge.to)!;
                                return (
                                    <motion.line
                                        key={i}
                                        x1={`${fromNode.x}%`}
                                        y1={`${fromNode.y}%`}
                                        x2={`${toNode.x}%`}
                                        y2={`${toNode.y}%`}
                                        stroke="rgba(148, 163, 184, 0.2)"
                                        strokeWidth="2"
                                        initial={{ pathLength: 0, opacity: 0 }}
                                        whileInView={{ pathLength: 1, opacity: 1 }}
                                        transition={{ duration: 1.5, delay: 0.5 }}
                                    />
                                );
                            })}
                        </svg>

                        {/* Nodes */}
                        {nodes.map((node) => (
                            <motion.div
                                key={node.id}
                                className={`absolute w-12 h-12 rounded-full ${node.color} shadow-lg shadow-current/50 flex items-center justify-center z-10`}
                                style={{ left: `${node.x}%`, top: `${node.y}%`, marginLeft: '-1.5rem', marginTop: '-1.5rem' }}
                                initial={{ scale: 0, opacity: 0 }}
                                whileInView={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 15, delay: node.id * 0.2 }}
                                whileHover={{ scale: 1.2, cursor: 'pointer' }}
                            >
                                <div className="w-6 h-6 bg-white/20 rounded-full" />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
