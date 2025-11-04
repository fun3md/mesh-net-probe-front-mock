import React from 'react';
import type { Alert, Probe } from '../types';
import { AlertSeverity } from '../types';
import { XCircleIcon, ExclamationTriangleIcon } from './Icons';

interface AlertsPanelProps {
    alerts: Alert[];
    probes: Probe[];
}

const AlertItem: React.FC<{ alert: Alert, probeName: string }> = ({ alert, probeName }) => {
    const getSeverityClasses = (severity: AlertSeverity) => {
        switch (severity) {
            case AlertSeverity.Critical:
                return {
                    icon: <XCircleIcon className="w-5 h-5 text-red-400" />,
                    text: 'text-red-400',
                    border: 'border-red-500/30'
                };
            case AlertSeverity.Warning:
                return {
                    icon: <ExclamationTriangleIcon className="w-5 h-5 text-yellow-400" />,
                    text: 'text-yellow-400',
                    border: 'border-yellow-500/30'
                };
            default:
                return {
                    icon: <div />,
                    text: 'text-gray-400',
                    border: 'border-gray-700'
                };
        }
    };
    
    const { icon, text, border } = getSeverityClasses(alert.severity);

    return (
        <div className={`flex items-start p-2 space-x-3 border-l-2 ${border}`}>
            <div className="flex-shrink-0 mt-0.5">{icon}</div>
            <div className="flex-1">
                <p className={`text-sm font-semibold ${text}`}>{probeName}</p>
                <p className="text-sm text-gray-300">{alert.message}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</p>
            </div>
        </div>
    );
}


const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts, probes }) => {
    const probeMap = new Map(probes.map(p => [p.id, p.name]));

    return (
        <div className="flex-grow overflow-y-auto pr-2">
            {alerts.length > 0 ? (
                <div className="space-y-3">
                    {alerts.map(alert => (
                         <AlertItem key={alert.id} alert={alert} probeName={probeMap.get(alert.probeId) || alert.probeId} />
                    ))}
                </div>
            ) : (
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <p className="text-lg font-semibold text-green-400">No Active Alerts</p>
                        <p className="text-sm text-gray-400">System is operating normally.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AlertsPanel;
