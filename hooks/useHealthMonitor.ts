import { useMemo } from 'react';
import { Probe, Measurement, Alert, AlertSeverity, ProbeStatus } from '../types';

const PACKET_LOSS_THRESHOLD = 0.15; // 15%
const LATENCY_SPIKE_FACTOR = 2.5;
const RECENT_MEASUREMENT_COUNT = 20;

export const useHealthMonitor = (probes: Probe[], measurements: Measurement[]): Alert[] => {
    
    return useMemo(() => {
        const activeAlerts: Alert[] = [];
        const checkedMeasurements = new Map<string, Measurement[]>();

        // Group measurements by probe and target
        measurements.forEach(m => {
            const key = `${m.probeId}::${m.targetId}`;
            if (!checkedMeasurements.has(key)) {
                checkedMeasurements.set(key, []);
            }
            checkedMeasurements.get(key)!.push(m);
        });


        // 1. Check probe statuses
        probes.forEach(probe => {
            if (probe.status === ProbeStatus.Offline) {
                activeAlerts.push({
                    id: `probe-offline-${probe.id}`,
                    timestamp: Date.now(),
                    severity: AlertSeverity.Critical,
                    probeId: probe.id,
                    message: `Probe is offline. Last seen: ${new Date(probe.lastSeen).toLocaleString()}.`,
                });
            } else if (probe.status === ProbeStatus.Degraded) {
                 activeAlerts.push({
                    id: `probe-degraded-${probe.id}`,
                    timestamp: Date.now(),
                    severity: AlertSeverity.Warning,
                    probeId: probe.id,
                    message: `Probe is in a degraded state.`,
                });
            }
        });

        // 2. Check all measurement groups
        checkedMeasurements.forEach((measurementGroup, key) => {
            const [probeId, targetId] = key.split('::');

            const relevantMeasurements = measurementGroup.slice(-RECENT_MEASUREMENT_COUNT);

            if (relevantMeasurements.length >= 10) { // Only analyze if we have enough data
                const timeouts = relevantMeasurements.filter(m => m.latencyMs >= 1000);
                const validMeasurements = relevantMeasurements.filter(m => m.latencyMs < 1000);

                // Packet Loss Check
                if (timeouts.length / relevantMeasurements.length > PACKET_LOSS_THRESHOLD) {
                    activeAlerts.push({
                        id: `packet-loss-${probeId}-${targetId}`,
                        timestamp: Date.now(),
                        severity: AlertSeverity.Critical,
                        probeId: probeId,
                        targetId: targetId,
                        message: `High packet loss detected (${((timeouts.length / relevantMeasurements.length) * 100).toFixed(0)}% loss) for target ${targetId}.`,
                    });
                }
                
                // Latency Spike Check
                if (validMeasurements.length > 5) {
                    const overallAverage = validMeasurements.reduce((sum, m) => sum + m.latencyMs, 0) / validMeasurements.length;
                    const recentSlice = validMeasurements.slice(-5);
                    const recentAverage = recentSlice.reduce((sum, m) => sum + m.latencyMs, 0) / recentSlice.length;

                    if (recentAverage > overallAverage * LATENCY_SPIKE_FACTOR && recentAverage > 100) { // also check if latency is somewhat high
                         activeAlerts.push({
                            id: `latency-spike-${probeId}-${targetId}`,
                            timestamp: Date.now(),
                            severity: AlertSeverity.Warning,
                            probeId: probeId,
                            targetId: targetId,
                            message: `Latency spike detected for target ${targetId}. Avg: ${recentAverage.toFixed(0)}ms, Baseline: ${overallAverage.toFixed(0)}ms.`,
                        });
                    }
                }
            }
        });
        
        return activeAlerts.sort((a, b) => {
             const severityOrder = { 'critical': 0, 'warning': 1, 'info': 2 };
             if (severityOrder[a.severity] !== severityOrder[b.severity]) {
                 return severityOrder[a.severity] - severityOrder[b.severity];
             }
             return b.timestamp - a.timestamp;
        });
    }, [probes, measurements]);
};
