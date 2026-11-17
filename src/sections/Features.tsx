import React from 'react';
import { motion } from 'framer-motion';
import { Network, Share2, Shield, Zap } from 'lucide-react';

const features = [
    {
        icon: <Network className="w-8 h-8 text-blue-400" />,
        title: "Deep Relationship Mapping",
        description: "Visualize complex connections between entities with our advanced graph engine."
    },
    {
        icon: <Zap className="w-8 h-8 text-amber-400" />,
        title: "Real-time Intelligence",
        description: "Get instant insights as data evolves. Our system processes changes in milliseconds."
    },
    {
        icon: <Share2 className="w-8 h-8 text-emerald-400" />,
        title: "Collaborative Exploration",
        description: "Share graph views and insights with your team securely and efficiently."
    },
    {
        icon: <Shield className="w-8 h-8 text-rose-400" />,
        title: "Enterprise Grade Security",
        description: "Your data is protected by state-of-the-art encryption and access controls."
    }
];

export const Features: React.FC = () => {
    return (
        <section className="py-24 bg-slate-950 relative overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Why GraphSight?</h2>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                        Empowering organizations to see the unseen and make data-driven decisions.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-8 rounded-2xl hover:bg-slate-800/50 transition-colors"
                        >
                            <div className="bg-slate-950/50 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-slate-800/50">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                            <p className="text-slate-400 leading-relaxed">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
