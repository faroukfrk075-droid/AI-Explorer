import React, { type ReactNode } from 'react';

interface MainLayoutProps {
    header: ReactNode;
    sidebar: ReactNode;
    main: ReactNode;
    detailPanel: ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ header, sidebar, main, detailPanel }) => {
    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden font-sans text-text selection:bg-primary selection:text-white">
            {header}
            <div className="flex flex-1 overflow-hidden relative">
                {sidebar}
                {main}
                {detailPanel}
            </div>
        </div>
    );
};
