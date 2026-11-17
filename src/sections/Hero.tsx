import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { DataNebula } from '../components/visuals/DataNebula';

export const Hero: React.FC = () => {
    return (
        <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden bg-slate-950">
            {/* 3D Background */}
            <DataNebula />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10 pointer-events-none" />

            {/* Content */}
            <div className="relative z-20 container mx-auto px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-6">
                        Reveal the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-500">Unseen</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Navigate the complexity of relationships with our high-dimensional visual intelligence platform.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            to="/signup"
                            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-semibold transition-all shadow-lg hover:shadow-blue-500/25"
                        >
                            Get Started
                        </Link>
                        <Link
                            to="/app"
                            className="w-full sm:w-auto px-8 py-4 bg-slate-800/50 hover:bg-slate-700/50 backdrop-blur-sm border border-slate-700 text-white rounded-full font-semibold transition-all"
                        >
                            Live Demo
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
