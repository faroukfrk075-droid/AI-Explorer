import React, { useEffect, useState } from 'react';
import { Clock, Search , ArrowRight, Database, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface HistoryItem {
    query: string;
    depth: number;
    timestamp: number;
    nodeCount: number;
}

interface HistoryTabProps {
    onSelect: (term: string) => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({ onSelect }) => {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/history');
                if (res.ok) {
                    const data = await res.json();
                    setHistory(data);
                }
            } catch (error) {
                console.error("Failed to fetch history", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp * 1000);
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
            ' • ' +
            date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-40 text-slate-500 gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-xs">Accessing Vault...</span>
            </div>
        );
    }

    if (history.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-40 text-slate-500 gap-2 text-center px-6">
                <Database className="h-8 w-8 opacity-20" />
                <span className="text-xs">The Vault is empty.<br />Start searching to build intelligence.</span>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Recent Intelligence</h3>
            <ul className="space-y-2">
                {history.map((item, idx) => (
                    <motion.li
                        key={`${item.query}-${idx}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                    >
                        <button
                            onClick={() => onSelect(item.query)}
                            className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/10 group transition-all text-left"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-slate-800 text-slate-400 group-hover:text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                                    <Clock className="h-4 w-4" />
                                </div>
                                <div>
                                    <div className="font-medium text-sm text-slate-200 group-hover:text-white transition-colors">
                                        {item.query}
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] text-slate-500 capitalize">
                                        <span>Depth {item.depth}</span>
                                        <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                                        <span>{formatTime(item.timestamp)}</span>
                                    </div>
                                </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                        </button>
                    </motion.li>
                ))}
            </ul>
        </div>
    );
};
