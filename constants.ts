import { Probe, Target, Measurement, Platform, Architecture, ProbeStatus } from './types';

export const MOCK_PROBES: Probe[] = [
  { id: 'probe-01', name: 'gcp-us-central1-a', status: ProbeStatus.Online, platform: Platform.Linux, architecture: Architecture.X64, location: 'Iowa, USA', ip: '10.1.2.3', lastSeen: '2025-11-03T10:00:00Z' },
  { id: 'probe-02', name: 'aws-eu-west-1-b', status: ProbeStatus.Online, platform: Platform.Linux, architecture: Architecture.ARM64, location: 'Dublin, Ireland', ip: '172.16.0.5', lastSeen: '2025-11-03T10:00:05Z' },
  { id: 'probe-03', name: 'azure-jp-east-c', status: ProbeStatus.Online, platform: Platform.Windows, architecture: Architecture.X64, location: 'Tokyo, Japan', ip: '192.168.1.10', lastSeen: '2025-11-03T09:55:10Z' },
  { id: 'probe-04', name: 'dev-macbook-pro', status: ProbeStatus.Online, platform: Platform.MacOS, architecture: Architecture.ARM64, location: 'Home Office', ip: '192.168.8.123', lastSeen: '2025-11-03T10:00:15Z' },
  { id: 'probe-05', name: 'edge-router-sf', status: ProbeStatus.Offline, platform: Platform.Linux, architecture: Architecture.X64, location: 'San Francisco, USA', ip: '203.0.113.25', lastSeen: '2025-11-03T08:30:00Z' },
  { id: 'probe-06', name: 'lab-rasp-pi', status: ProbeStatus.Degraded, platform: Platform.Linux, architecture: Architecture.ARM64, location: 'Network Lab', ip: '10.10.0.5', lastSeen: '2025-11-03T09:58:00Z' },
];

export const MOCK_TARGETS: Target[] = [
  { id: 'target-01', address: '8.8.8.8', description: 'Google DNS' },
  { id: 'target-02', address: '1.1.1.1', description: 'Cloudflare DNS' },
  { id: 'target-03', address: '208.67.222.222', description: 'OpenDNS' },
  { id: 'target-04', address: 'github.com', description: 'GitHub' },
];

export const generateMockMeasurements = (probeId: string, targetId: string, count: number, intervalSeconds: number): Measurement[] => {
  const measurements: Measurement[] = [];
  const now = Date.now();
  
  const highPacketLossProbe = probeId === 'probe-03';
  const latencySpikeProbe = probeId === 'probe-02';

  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - i) * intervalSeconds * 1000;
    const baseLatency = 20 + Math.random() * 50;
    const jitter = (Math.random() - 0.5) * 10;
    
    const packetLossRate = highPacketLossProbe ? 0.20 : 0.02; // 20% loss for the specific probe
    const shouldSpike = latencySpikeProbe && i > count - 15; // Induce a spike in the last 15 measurements for another probe

    const isLoss = Math.random() < packetLossRate;
    
    let latencyMs: number;
    if (isLoss) {
        latencyMs = 2000; // Simulate timeout
    } else if (shouldSpike) {
        latencyMs = baseLatency + 120 + Math.random() * 40;
    } else {
        latencyMs = baseLatency + jitter;
    }

    measurements.push({
      timestamp,
      latencyMs: parseFloat(latencyMs.toFixed(3)),
      probeId,
      targetId,
    });
  }
  return measurements;
};