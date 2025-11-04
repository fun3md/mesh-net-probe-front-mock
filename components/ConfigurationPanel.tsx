import React, { useState } from 'react';
import type { Target } from '../types';
import { Cog6ToothIcon, TrashIcon, PlusCircleIcon } from './Icons';

interface ConfigurationPanelProps {
    targets: Target[];
    onAddTarget: (address: string, description: string) => void;
    onRemoveTarget: (targetId: string) => void;
    measurementInterval: number;
    onIntervalChange: (interval: number) => void;
}

const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({ 
    targets, 
    onAddTarget, 
    onRemoveTarget, 
    measurementInterval, 
    onIntervalChange 
}) => {
    const [newAddress, setNewAddress] = useState('');
    const [newDescription, setNewDescription] = useState('');

    const handleAddClick = () => {
        if (newAddress.trim() && newDescription.trim()) {
            onAddTarget(newAddress.trim(), newDescription.trim());
            setNewAddress('');
            setNewDescription('');
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center mb-4">
                <Cog6ToothIcon className="h-6 w-6 text-gray-400 mr-3" />
                <h3 className="text-lg font-semibold text-gray-200">Configuration</h3>
            </div>
            
            <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                {/* Measurement Settings */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-400 mb-2">Measurement Settings</h4>
                    <label className="flex items-center text-sm text-gray-300">
                        Interval (seconds):
                        <input
                            type="number"
                            min="1"
                            max="300"
                            value={measurementInterval}
                            onChange={(e) => onIntervalChange(Number(e.target.value))}
                            className="ml-2 w-20 bg-gray-900 border border-gray-700 rounded-md px-2 py-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </label>
                </div>
                
                {/* Target Management */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-400 mb-2">Manage Targets</h4>
                    <div className="space-y-2">
                        {targets.map(target => (
                            <div key={target.id} className="flex items-center justify-between bg-gray-900/50 p-2 rounded-md">
                                <div>
                                    <p className="text-sm font-medium text-gray-200">{target.address}</p>
                                    <p className="text-xs text-gray-400">{target.description}</p>
                                </div>
                                <button onClick={() => onRemoveTarget(target.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Add New Target */}
                <div>
                     <h4 className="text-sm font-semibold text-gray-400 mb-2">Add New Target</h4>
                     <div className="space-y-2">
                        <input
                            type="text"
                            placeholder="Address (e.g., 8.8.8.8)"
                            value={newAddress}
                            onChange={(e) => setNewAddress(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-md px-2 py-1.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                         <input
                            type="text"
                            placeholder="Description (e.g., Google DNS)"
                            value={newDescription}
                            onChange={(e) => setNewDescription(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-md px-2 py-1.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button 
                            onClick={handleAddClick} 
                            className="w-full flex items-center justify-center bg-blue-600/50 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-md transition-colors text-sm"
                        >
                            <PlusCircleIcon className="w-5 h-5 mr-2"/>
                            Add Target
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfigurationPanel;