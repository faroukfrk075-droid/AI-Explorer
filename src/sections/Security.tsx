import React from 'react';
import { Lock } from 'lucide-react';

export const Security: React.FC = () => {
    return (
        <section className="py-20 bg-slate-950 border-t border-slate-900/50">
            <div className="container mx-auto px-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-900 border border-slate-800 mb-6">
                    <Lock className="w-8 h-8 text-slate-400" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                    Security First Architecture
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto">
                    Built with modern authentication standards. Your data is encrypted in transit and at rest, ensuring that sensitive relationship maps remain confidential.
                </p>
            </div>
        </section>
    );
};
