import React from 'react';
import { Link } from 'react-router-dom';

export const CTA: React.FC = () => {
    return (
        <section className="py-24 bg-slate-950 border-t border-slate-900">
            <div className="container mx-auto px-6 text-center">
                <div className="max-w-4xl mx-auto bg-gradient-to-r from-blue-900/20 to-violet-900/20 border border-white/10 rounded-3xl p-12 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-slate-950/50 backdrop-blur-3xl -z-10" />

                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                        Ready to visualize your data?
                    </h2>
                    <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                        Join thousands of analysts and data scientists who rely on GraphSight for their daily operations.
                    </p>

                    <Link
                        to="/signup"
                        className="inline-block px-10 py-4 bg-white text-slate-900 rounded-full font-bold text-lg hover:bg-slate-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                    >
                        Start Free Trial
                    </Link>
                </div>
            </div>
        </section>
    );
};
