export interface Server {
  id: string;
  name: string;
  host: string;
  port: number;
  apiKey: string;
  color: string;
}

export interface CpuStats {
  percent: number;
  count: number;
  model?: string;
  freq_mhz?: number;
}

export interface MemoryStats {
  total: number;
  used: number;
  available: number;
  percent: number;
}

export interface DiskPartition {
  mountpoint: string;
  total: number;
  used: number;
  free: number;
  percent: number;
  fstype?: string;
}

export interface NetworkIO {
  bytes_sent: number;
  bytes_recv: number;
  packets_sent: number;
  packets_recv: number;
}

export interface ServerStats {
  cpu: CpuStats;
  memory: MemoryStats;
  disks: DiskPartition[];
  network: NetworkIO;
  uptime: number;
  hostname: string;
  os: string;
  kernel?: string;
  load_avg: [number, number, number];
  timestamp: number;
}

export type ServerStatus = 'online' | 'offline' | 'loading';

export interface ServerState {
  stats: ServerStats | null;
  status: ServerStatus;
  error?: string;
  networkSpeed?: { in: number; out: number };
}
