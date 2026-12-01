import { useEffect, useRef, useState } from "react";
import { getJson, POLL_MS } from "./api.js";

export const MAX_ROWS = 1200; // tope de lotes que se conservan en pantalla (los más recientes)

// Carga el historial una vez y después consulta /live; si hay pasos nuevos,
// pide solo las filas posteriores (after_batch) y las agrega.
export function useMetrics() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("connecting"); // connecting | live | stale | offline
  const [updatedAt, setUpdatedAt] = useState(null);
  const lastBatch = useRef(0);
  const runId = useRef(null);

  useEffect(() => {
    let stopped = false;
    let timer;

    async function reload() {
      const h = await getJson(`/api/metrics/history?limit=${MAX_ROWS}`);
      if (stopped) return;
      setRows(h.data);
      runId.current = h.run_id;
      lastBatch.current = h.data.length ? h.data[h.data.length - 1].batch_id : 0;
    }

    async function tick() {
      try {
        const live = await getJson("/api/metrics/live");
        const d = live.data;
        if (d) {
          if (d.run_id !== runId.current || d.batch_id < lastBatch.current) {
            await reload();
          } else if (d.batch_id > lastBatch.current) {
            const h = await getJson(`/api/metrics/history?after_batch=${lastBatch.current}`);
            if (!stopped && h.data.length) {
              setRows((prev) => [...prev, ...h.data].slice(-MAX_ROWS));
              lastBatch.current = h.data[h.data.length - 1].batch_id;
            }
          }
          setStatus(live.status === "ok" ? "live" : "stale");
          setUpdatedAt(new Date());
        } else {
          setStatus("connecting");
        }
      } catch {
        setStatus("offline");
      }
      if (!stopped) timer = setTimeout(tick, POLL_MS);
    }

    tick();
    return () => { stopped = true; clearTimeout(timer); };
  }, []);

  return { rows, status, updatedAt };
}
