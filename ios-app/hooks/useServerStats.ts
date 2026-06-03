import { useState, useEffect, useRef } from 'react';
import type { Server, ServerStats, ServerState, NetworkIO } from '../types';

const POLL_MS = 5000;

function calcSpeed(curr: NetworkIO, prev: NetworkIO, elapsedMs: number) {
  const s = elapsedMs / 1000;
  return {
    in: Math.max(0, (curr.bytes_recv - prev.bytes_recv) / s),
    out: Math.max(0, (curr.bytes_sent - prev.bytes_sent) / s),
  };
}

export function useServerStats(server: Server): ServerState {
  const [state, setState] = useState<ServerState>({ stats: null, status: 'loading' });
  const prevNet = useRef<NetworkIO | null>(null);
  const prevTime = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const controller = new AbortController();
        const tmo = setTimeout(() => controller.abort(), 6000);
        const headers: Record<string, string> = {};
        if (server.apiKey) headers['X-API-Key'] = server.apiKey;

        const res = await fetch(`http://${server.host}:${server.port}/api/stats`, {
          headers,
          signal: controller.signal,
        });
        clearTimeout(tmo);

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: ServerStats = await res.json();
        if (!active) return;

        const now = Date.now();
        let networkSpeed: { in: number; out: number } | undefined;
        if (prevNet.current && prevTime.current) {
          networkSpeed = calcSpeed(data.network, prevNet.current, now - prevTime.current);
        }
        prevNet.current = data.network;
        prevTime.current = now;

        setState({ stats: data, status: 'online', networkSpeed });
      } catch {
        if (active) setState((p) => ({ ...p, status: 'offline' }));
      } finally {
        if (active) timer = setTimeout(poll, POLL_MS);
      }
    }

    poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [server.host, server.port, server.apiKey]);

  return state;
}
