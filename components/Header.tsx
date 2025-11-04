
import React from 'react';
import { ChartBarIcon } from './Icons';

const Header: React.FC = () => {
    return (
        <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-10">
            <div className="max-w-screen-2xl mx-auto px-4 lg:px-6 py-3">
                <div className="flex items-center space-x-3">
                     <ChartBarIcon className="h-8 w-8 text-blue-500" />
                     <h1 className="text-xl font-bold tracking-tight text-gray-100">
                        Distributed Mesh Probe System
                    </h1>
                </div>
            </div>
        </header>
    );
};

export default Header;
