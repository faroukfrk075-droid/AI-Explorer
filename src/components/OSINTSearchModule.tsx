import React, { useState } from 'react';
import { Search, Loader2, ExternalLink, AlertCircle, Database } from 'lucide-react';
import { searchOSINT, type OSINTResult } from '../services/api';

export const OSINTSearchModule: React.FC = () => {
    const [query, setQuery] = useState('');
    const [platform, setPlatform] = useState('linkedin');
    const [results, setResults] = useState<OSINTResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsLoading(true);
        setError(null);
        setHasSearched(true);

        try {
            const data = await searchOSINT(query, platform);
            setResults(data);
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching results');
        } finally {
            setIsLoading(false);
        }
    };

    const getPlatformBadgeColor = (platformName: string) => {
        const p = platformName.toLowerCase();
        if (p.includes('linkedin')) return 'bg-blue-900/50 text-blue-300 border-blue-700/50';
        if (p.includes('facebook')) return 'bg-blue-800/50 text-blue-200 border-blue-600/50';
        if (p.includes('thawra')) return 'bg-orange-900/50 text-orange-300 border-orange-700/50';
        return 'bg-slate-800 text-slate-300 border-slate-700';
    };

    return (
        <div className="flex flex-col h-full bg-slate-950 text-slate-100 p-6 overflow-hidden w-full">
            <div className="max-w-6xl mx-auto w-full flex flex-col h-full">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                        <Database className="w-6 h-6 text-blue-500" />
                        OSINT Search
                    </h2>
                    <p className="text-slate-400">Deep search across social platforms and targeted sources.</p>
                </div>

                <form onSubmit={handleSearch} className="flex gap-4 mb-8">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Enter search query or keywords..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                    </div>

                    <select
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[200px]"
                    >
                        <option value="linkedin">LinkedIn</option>
                        <option value="facebook_global">Facebook Global</option>
                        <option value="thawra_news">Thawra News</option>
                    </select>

                    <button
                        type="submit"
                        disabled={isLoading || !query.trim()}
                        className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                        {isLoading ? 'Scanning...' : 'Analyze'}
                    </button>
                </form>

                <div className="flex-1 overflow-auto bg-slate-900/50 border border-slate-800 rounded-xl relative">
                    {error ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                            {error.toLowerCase().includes('missing google api credentials') ? (
                                <div className="bg-red-950/60 border border-red-800 rounded-xl p-8 max-w-md">
                                    <AlertCircle className="w-12 h-12 mb-4 text-red-500 mx-auto" />
                                    <p className="text-xl font-bold text-red-400 mb-2">Configuration API manquante</p>
                                    <p className="text-sm text-red-300/80">
                                        Les variables <code className="bg-red-900/50 px-1.5 py-0.5 rounded text-red-200">GOOGLE_API_KEY</code> et{' '}
                                        <code className="bg-red-900/50 px-1.5 py-0.5 rounded text-red-200">GOOGLE_CX</code> ne sont pas configurées dans le fichier{' '}
                                        <code className="bg-red-900/50 px-1.5 py-0.5 rounded text-red-200">.env</code> du serveur.
                                    </p>
                                </div>
                            ) : (
                                <div className="text-red-400">
                                    <AlertCircle className="w-12 h-12 mb-4 opacity-50 mx-auto" />
                                    <p className="text-lg font-medium">{error}</p>
                                </div>
                            )}
                        </div>
                    ) : !hasSearched ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-6 text-center">
                            <Database className="w-16 h-16 mb-4 opacity-20" />
                            <p className="text-lg">Enter a query and select a platform to begin search.</p>
                        </div>
                    ) : isLoading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-blue-500 p-6 text-center bg-slate-950/20 backdrop-blur-sm z-10">
                            <Loader2 className="w-12 h-12 mb-4 animate-spin" />
                            <p className="text-lg font-medium animate-pulse">Running OSINT scan...</p>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-6 text-center">
                            <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
                            <p className="text-lg">No results found for this query.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-900 sticky top-0 z-10">
                                <tr>
                                    <th className="p-4 border-b border-slate-800 font-medium text-slate-400 w-32">Platform</th>
                                    <th className="p-4 border-b border-slate-800 font-medium text-slate-400 w-32">Date</th>
                                    <th className="p-4 border-b border-slate-800 font-medium text-slate-400">Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((result, idx) => (
                                    <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                                        <td className="p-4 align-top">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getPlatformBadgeColor(result.platform)}`}>
                                                {result.platform}
                                            </span>
                                        </td>
                                        <td className="p-4 align-top text-sm text-slate-400 whitespace-nowrap">
                                            {result.date || 'Unknown'}
                                        </td>
                                        <td className="p-4 align-top">
                                            <a
                                                href={result.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-400 hover:text-blue-300 font-medium text-lg flex items-start gap-2 mb-2 group"
                                            >
                                                {result.title}
                                                <ExternalLink className="w-4 h-4 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </a>
                                            <p className="text-slate-300 text-sm leading-relaxed">
                                                {result.snippet}
                                            </p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};
