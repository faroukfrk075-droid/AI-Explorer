import React, { type ReactNode } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

interface LandingLayoutProps {
    children?: ReactNode;
}

export const LandingLayout: React.FC<LandingLayoutProps> = ({ children }) => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            // Refreshing to clear all states/cache as recommended
            navigate(0);
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">

                        {/* Logo & Brand Section */}
                        <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
                            <img
                                src="/Logo1.png"
                                alt="GraphSight Logo"
                                className="h-10 w-10 object-contain drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]"
                            />
                            <div className="flex-shrink-0 font-bold text-xl text-white tracking-tight">
                                GraphSight.ai
                            </div>
                        </Link>

                        {/* Navigation Links */}
                        <div className="hidden md:block">
                            <div className="ml-10 flex items-center space-x-4">
                                {currentUser ? (
                                    <>
                                        <Link
                                            to="/app"
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-medium transition-all shadow-lg shadow-blue-900/20"
                                        >
                                            Open Dashboard
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 px-5 py-2 rounded-full text-sm font-medium transition-all"
                                        >
                                            Log Out
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link to="/login" className="hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                            Login
                                        </Link>
                                        <Link to="/signup" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-medium transition-colors shadow-lg shadow-blue-900/20">
                                            Sign Up
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-grow pt-16">
                {children || <Outlet />}
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-900 bg-slate-950 py-12">
                <div className="max-w-7xl mx-auto px-4 text-center text-slate-500">
                    <p>&copy; 2026 GraphSight.ai. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};


