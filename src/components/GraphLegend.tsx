export function GraphLegend() {
    return (
        <div className="absolute bottom-4 left-4 z-[1000] p-4 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl flex flex-col gap-3 min-w-[160px]">
            <div className="flex flex-col gap-2">
                <h3 className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">
                    Entities
                </h3>
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-sm bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Company</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-sm bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                    <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Person</span>
                </div>
            </div>

            <div className="h-px bg-white/5 my-1" />

            <div className="flex flex-col gap-2">
                <h3 className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">
                    Relationships
                </h3>
                <div className="flex items-center gap-3">
                    <div className="w-6 h-[2px] bg-slate-400" />
                    <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Verified</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-6 h-[2px] border-t-2 border-dashed border-slate-500" />
                    <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Inferred</span>
                </div>
            </div>
        </div>
    );
}
