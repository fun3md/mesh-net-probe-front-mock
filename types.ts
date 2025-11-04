export enum Platform {
  Linux = 'linux',
  MacOS = 'macos',
  Windows = 'windows',
}

export enum Architecture {
  X64 = 'x64',
  ARM64 = 'arm64',
}

export enum ProbeStatus {
  Online = 'online',
  Offline = 'offline',
  Degraded = 'degraded',
}

export enum AlertSeverity {
  Critical = 'critical',
  Warning = 'warning',
  Info = 'info',
}

export interface Probe {
  id: string;
  name: string;
  status: ProbeStatus;
  platform: Platform;
  architecture: Architecture;
  location: string;
  ip: string;
  lastSeen: string;
}

export interface Target {
  id: string;
  address: string;
  description: string;
}

export interface Measurement {
  timestamp: number;
  latencyMs: number;
  probeId: string;
  targetId: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface Alert {
  id: string;
  timestamp: number;
  severity: AlertSeverity;
  probeId: string;
  targetId?: string;
  message: string;
}