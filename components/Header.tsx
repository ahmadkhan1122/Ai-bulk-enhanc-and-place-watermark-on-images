
import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="bg-slate-900/60 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4 text-center">
                <h1 className="text-2xl md:text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                        Ai Enhancer
                    </span>
                </h1>
                <p className="text-xs text-slate-500 mt-1">made with ❤️ by Ahmad</p>
            </div>
        </header>
    );
};