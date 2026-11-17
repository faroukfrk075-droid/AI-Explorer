import React from 'react';
import { LandingLayout } from '../layouts/LandingLayout';
import { Hero } from '../sections/Hero';
import { Features } from '../sections/Features';
import { MiniGraph } from '../sections/MiniGraph';
import { Security } from '../sections/Security';
import { CTA } from '../sections/CTA';

export const LandingPage: React.FC = () => {
    return (
        <LandingLayout>
            <div className="bg-slate-950 min-h-screen text-slate-50 selection:bg-blue-500/30">
                <Hero />
                <Features />
                <MiniGraph />
                <Security />
                <CTA />
            </div>
        </LandingLayout>
    );
};
