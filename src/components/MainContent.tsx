import React from 'react';

interface MainContentProps {
    isLoading: boolean;
    hasData: boolean;
    error?: string | null;
    children?: React.ReactNode;
}

export const MainContent: React.FC<MainContentProps> = ({ isLoading, hasData, error, children }) => {
    return (
        <main className="flex-1 relative bg-background overflow-hidden flex flex-col">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
                    backgroundSize: '24px 24px'
                }}>
            </div>

            {isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center z-10">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-primary font-medium animate-pulse">Analyzing relationships...</p>
                </div>
            ) : error ? (
                <div className="flex-1 flex flex-col items-center justify-center z-10 text-center p-6">
                    <div className="w-24 h-24 mb-6 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-red-500 mb-2">Analysis Failed</h2>
                    <p className="text-subtext max-w-md">{error}</p>
                </div>
            ) : hasData ? (
                <div className="flex-1 z-10 p-6">
                    {children}
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center z-10 text-center p-6">
                    <div className="w-24 h-24 mb-6 rounded-full bg-surface border border-border flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-subtext" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <h2 className="text-2xl font-bold text-text mb-2">Ready to Explore</h2>
                    <p className="text-subtext max-w-md">
                        Enter a person's name in the search bar above to visualize their network of connections and professional relationships.
                    </p>
                </div>
            )}
        </main>
    );
};
