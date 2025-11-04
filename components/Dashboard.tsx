import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { MOCK_PROBES, MOCK_TARGETS, generateMockMeasurements } from '../constants';
import type { Probe, Target, Measurement, Alert } from '../types';
import Header from './Header';
import ProbeList from './ProbeList';
import LatencyChart from './LatencyChart';
import GeminiAssistant from './GeminiAssistant';
import Card from './Card';
import AlertsPanel from './AlertsPanel';
import ConfigurationPanel from './ConfigurationPanel';
import { TargetIcon, GlobeAltIcon, ClockIcon, BellIcon } from './Icons';
import { useHealthMonitor } from '../hooks/useHealthMonitor';

const Dashboard: React.FC = () => {
    const [probes] = useState<Probe[]>(MOCK_PROBES);
    const [targets, setTargets] = useState<Target[]>(MOCK_TARGETS);
    const [selectedProbe, setSelectedProbe] = useState<Probe | null>(MOCK_PROBES[0]);
    const [selectedTarget, setSelectedTarget] = useState<Target | null>(targets[0] || null);
    const [measurements, setMeasurements] = useState<Measurement[]>([]);
    const [measurementInterval, setMeasurementInterval] = useState(5); // in seconds
    
    // Generate measurements for all online/degraded probes to simulate a real system
    const allMeasurements = useMemo(() => {
        let allData: Measurement[] = [];
        probes.forEach(probe => {
            if (probe.status !== 'offline') {
                targets.forEach(target => {
                    allData = allData.concat(generateMockMeasurements(probe.id, target.id, 100, measurementInterval));
                });
            }
        });
        return allData;
    }, [probes, targets, measurementInterval]);

    const alerts = useHealthMonitor(probes, allMeasurements);

    useEffect(() => {
        if (selectedProbe && selectedTarget) {
            const data = allMeasurements.filter(m => m.probeId === selectedProbe.id && m.targetId === selectedTarget.id);
            setMeasurements(data);
        } else {
            setMeasurements([]);
        }
    }, [selectedProbe, selectedTarget, allMeasurements]);
    
    // Ensure selectedTarget is valid when targets change
    useEffect(() => {
        if (!targets.find(t => t.id === selectedTarget?.id)) {
            setSelectedTarget(targets[0] || null);
        }
    }, [targets, selectedTarget]);


    const handleAddTarget = useCallback((address: string, description: string) => {
        const newTarget: Target = {
            id: `target-${Date.now()}`,
            address,
            description
        };
        setTargets(prev => [...prev, newTarget]);
    }, []);

    const handleRemoveTarget = useCallback((targetId: string) => {
        setTargets(prev => prev.filter(t => t.id !== targetId));
    }, []);


    const activeProbes = useMemo(() => probes.filter(p => p.status === 'online').length, [probes]);
    const degradedProbes = useMemo(() => probes.filter(p => p.status === 'degraded').length, [probes]);
    const offlineProbes = useMemo(() => probes.filter(p => p.status === 'offline').length, [probes]);
    
    const avgLatency = useMemo(() => {
        if (measurements.length === 0) return 0;
        const validMeasurements = measurements.filter(m => m.latencyMs < 1000);
        if(validMeasurements.length === 0) return 0;
        const sum = validMeasurements.reduce((acc, curr) => acc + curr.latencyMs, 0);
        return (sum / validMeasurements.length).toFixed(2);
    }, [measurements]);

    return (
        <div className="flex flex-col h-screen">
            <Header />
            <div className="flex-grow p-4 lg:p-6 space-y-4 lg:space-y-6 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    <Card>
                         <div className="flex items-center">
                            <GlobeAltIcon className="h-8 w-8 text-blue-400 mr-4"/>
                            <div>
                                <p className="text-sm text-gray-400">Total Probes</p>
                                <p className="text-2xl font-bold">{probes.length}</p>
                            </div>
                        </div>
                        <div className="mt-2 text-xs flex space-x-2">
                            <span className="text-green-400">{activeProbes} Online</span>
                            <span className="text-yellow-400">{degradedProbes} Degraded</span>
                            <span className="text-red-400">{offlineProbes} Offline</span>
                        </div>
                    </Card>
                    <Card>
                         <div className="flex items-center">
                            <TargetIcon className="h-8 w-8 text-green-400 mr-4"/>
                            <div>
                                <p className="text-sm text-gray-400">Monitored Targets</p>
                                <p className="text-2xl font-bold">{targets.length}</p>
                            </div>
                        </div>
                    </Card>
                    <Card>
                         <div className="flex items-center">
                            <ClockIcon className="h-8 w-8 text-purple-400 mr-4"/>
                             <div>
                                <p className="text-sm text-gray-400">Avg. Latency</p>
                                <p className="text-2xl font-bold">{avgLatency} ms</p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">For selected probe/target pair</p>
                    </Card>
                     <Card>
                         <div className="flex items-center">
                            <BellIcon className="h-8 w-8 text-yellow-400 mr-4"/>
                            <div>
                                <p className="text-sm text-gray-400">Active Alerts</p>
                                <p className="text-2xl font-bold">{alerts.length}</p>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                    <div className="lg:col-span-2 grid grid-cols-1 gap-4 lg:gap-6">
                         <Card className="h-[400px] lg:h-[450px]">
                            <h3 className="text-lg font-semibold mb-2 text-gray-200">Latency Analysis</h3>
                            <div className="flex items-center space-x-4 mb-4 text-sm flex-wrap">
                                <span className="text-gray-400">Probe:</span> 
                                <select value={selectedProbe?.id} onChange={(e) => setSelectedProbe(probes.find(p => p.id === e.target.value) || null)} className="bg-gray-800 border border-gray-700 rounded-md px-2 py-1 focus:ring-blue-500 focus:border-blue-500">
                                    {probes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                                <span className="text-gray-400">Target:</span> 
                                <select value={selectedTarget?.id || ''} onChange={(e) => setSelectedTarget(targets.find(t => t.id === e.target.value) || null)} className="bg-gray-800 border border-gray-700 rounded-md px-2 py-1 focus:ring-blue-500 focus:border-blue-500">
                                    {targets.map(t => <option key={t.id} value={t.id}>{t.address}</option>)}
                                </select>
                            </div>
                            <LatencyChart data={measurements} />
                        </Card>
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
                            <Card className="max-h-[400px] flex flex-col">
                                <h3 className="text-lg font-semibold mb-4 text-gray-200">Probe Fleet Status</h3>
                                <ProbeList probes={probes} selectedProbe={selectedProbe} onSelectProbe={setSelectedProbe} />
                            </Card>
                            <Card className="max-h-[400px] flex flex-col">
                                <div className="flex items-center mb-4">
                                    <BellIcon className="h-6 w-6 text-yellow-400 mr-3" />
                                    <h3 className="text-lg font-semibold text-gray-200">Active Alerts</h3>
                                </div>
                                <AlertsPanel alerts={alerts} probes={probes} />
                            </Card>
                             <Card className="max-h-[400px] flex flex-col">
                                <ConfigurationPanel 
                                    targets={targets}
                                    onAddTarget={handleAddTarget}
                                    onRemoveTarget={handleRemoveTarget}
                                    measurementInterval={measurementInterval}
                                    onIntervalChange={setMeasurementInterval}
                                />
                            </Card>
                        </div>
                    </div>
                    <div className="lg:col-span-1 min-h-[400px]">
                        <GeminiAssistant probes={probes} targets={targets} measurements={allMeasurements} alerts={alerts}/>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;