
import React from 'react';
import type { Probe } from '../types';
import { ProbeStatus } from '../types';
import { SignalIcon, CircleStackIcon } from './Icons';

interface ProbeListProps {
    probes: Probe[];
    selectedProbe: Probe | null;
    onSelectProbe: (probe: Probe) => void;
}

const getStatusClasses = (status: ProbeStatus): string => {
    switch (status) {
        case ProbeStatus.Online:
            return 'bg-green-500/20 text-green-400';
        case ProbeStatus.Degraded:
            return 'bg-yellow-500/20 text-yellow-400';
        case ProbeStatus.Offline:
            return 'bg-red-500/20 text-red-400';
        default:
            return 'bg-gray-500/20 text-gray-400';
    }
};

const getPlatformIcon = (platform: string) => {
    if (platform === 'linux') return '🐧';
    if (platform === 'macos') return '🍎';
    if (platform === 'windows') return '🪟';
    return '💻';
}

const ProbeList: React.FC<ProbeListProps> = ({ probes, selectedProbe, onSelectProbe }) => {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-400">
                <thead className="text-xs text-gray-400 uppercase bg-gray-900">
                    <tr>
                        <th scope="col" className="py-3 px-4">Name</th>
                        <th scope="col" className="py-3 px-4">Status</th>
                        <th scope="col" className="py-3 px-4">Platform</th>
                        <th scope="col" className="py-3 px-4">Location</th>
                        <th scope="col" className="py-3 px-4">IP</th>
                    </tr>
                </thead>
                <tbody>
                    {probes.map(probe => (
                        <tr
                            key={probe.id}
                            className={`border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer ${selectedProbe?.id === probe.id ? 'bg-blue-900/20' : ''}`}
                            onClick={() => onSelectProbe(probe)}
                        >
                            <td className="py-3 px-4 font-medium text-gray-200 whitespace-nowrap">{probe.name}</td>
                            <td className="py-3 px-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClasses(probe.status)}`}>
                                    <SignalIcon className="w-3 h-3 mr-1.5" />
                                    {probe.status}
                                </span>
                            </td>
                            <td className="py-3 px-4">
                                <span className="flex items-center">
                                    {getPlatformIcon(probe.platform)} <span className="ml-2">{probe.platform} / {probe.architecture}</span>
                                </span>
                            </td>
                            <td className="py-3 px-4">{probe.location}</td>
                            <td className="py-3 px-4 font-mono">{probe.ip}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProbeList;
