import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { type User } from 'firebase/auth';

interface HeaderProps {
    onSearch: (term: string) => void;
    currentUser?: User | null;
    onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSearch, currentUser, onLogout }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const location = useLocation();
    const isOsintPage = location.pathname.includes('/app/osint');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            onSearch(searchTerm);
        }
    };

    return (
        <header className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm flex items-center px-6 justify-between z-10 shrink-0">
            <div className="flex items-center gap-6 shrink-0">
                {/* Logo Link */}
                <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-all group">
                    <div className="relative">
                        <img
                            src="/LOG.png"
                            alt="GraphSight Logo"
                            className="h-10 w-10 rounded-full object-contain drop-shadow-[0_0_8px_rgba(59,130,246,0.5)] group-hover:drop-shadow-[0_0_12px_rgba(59,130,246,0.8)] transition-all"
                        />
                    </div>
                    <h1 className="font-bold text-lg tracking-tight text-slate-100 hidden sm:block">
                        AI Relationship Explorer
                    </h1>
                </Link>

                {/* Navigation links */}
                <nav className="hidden md:flex items-center gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-800">
                    <Link
                        to="/app"
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${!isOsintPage
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                            }`}
                    >
                        Graph Navigation
                    </Link>
                    <Link
                        to="/app/osint"
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${isOsintPage
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                            }`}
                    >
                        OSINT Search
                    </Link>
                </nav>
            </div>

            {!isOsintPage ? (
                <form onSubmit={handleSearch} className="relative w-full max-w-sm mx-4">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search for a name..."
                        className="w-full pl-10 pr-4 py-1.5 bg-slate-900/50 border border-slate-700 rounded-full text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </form>
            ) : <div className="w-full max-w-sm mx-4"></div>}

            <div className="flex items-center gap-4 shrink-0">
                {currentUser && (
                    <>
                        <span className="text-xs text-slate-500 hidden lg:block max-w-[150px] truncate">
                            {currentUser.email}
                        </span>
                        {onLogout && (
                            <button
                                onClick={onLogout}
                                className="text-slate-400 hover:text-white text-xs border border-slate-800 hover:border-slate-600 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap"
                            >
                                Log Out
                            </button>
                        )}
                    </>
                )}
            </div>
        </header>
    );
};
