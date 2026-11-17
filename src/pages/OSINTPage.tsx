import React from 'react';
import { OSINTSearchModule } from '../components/OSINTSearchModule';

export const OSINTPage: React.FC = () => {
    return (
        <div className="flex h-full overflow-hidden w-full relative">
            <OSINTSearchModule />
        </div>
    );
};
