import React, { useEffect, useState } from 'react';
import { History, Search, Loader2 } from 'lucide-react';

interface HistoryItem {
    query: string;
    id: string;
    timestamp: number;
}

interface SidebarHistoryProps {
    onSelect: (term: string) => void;
}

export const SidebarHistory: React.FC<SidebarHistoryProps> = ({ onSelect }) => {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchHistory = async () => {
        try {
            const res = await fetch('http://localhost:8000/api/history');
            if (res.ok) {
                const data = await res.json();
                setHistory(data);
            }
        } catch (error) {
            console.error("Failed to fetch sidebar history", error);
        } finally {
            setLoading(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchHistory();
    }, []);

    // Refresh every 5 seconds to keep it sync (rudimentary polling)
    useEffect(() => {
        const interval = setInterval(fetchHistory, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading && history.length === 0) {
        return (
            <div className="flex items-center justify-center py-4 opacity-50">
                <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
            </div>
        );
    }

    if (history.length === 0) return null;

    return (
        <div className="flex flex-col gap-2 mt-auto pt-4 border-t border-white/5">
            <div className="flex items-center gap-2 px-2 text-slate-500 mb-1">
                <History className="h-3 w-3" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Recent Searches</span>
            </div>

            <div className="flex flex-col max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent pr-1 relative">
                {history.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onSelect(item.query)}
                        className="group flex items-center gap-3 w-full p-2 rounded-lg hover:bg-white/5 text-left transition-colors"
                    >
                        <Search className="h-3 w-3 text-slate-600 group-hover:text-blue-400 transition-colors shrink-0" />
                        <span className="text-xs text-slate-400 group-hover:text-slate-200 truncate font-medium">
                            {item.query}
                        </span>
                    </button>
                ))}

                {/* Fade out mask at bottom */}
                <div className="sticky bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-900 to-transparent pointer-events-none"></div>
            </div>
        </div>
    );
};
