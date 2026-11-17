import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useGraphManager } from '../hooks/useGraphManager';
import { Header } from '../components/Header';

export const DashboardLayout: React.FC = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const graphProps = useGraphManager();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/');
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    return (
        <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
            {/* Shell wrapper for the dashboard */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Navigation Bar */}
                <Header onSearch={graphProps.handleSearch} currentUser={currentUser} onLogout={handleLogout} />

                <main className="flex-1 overflow-hidden relative">
                    <Outlet context={graphProps} />
                </main>
            </div>
        </div>
    );
};
