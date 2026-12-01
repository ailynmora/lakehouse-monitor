import { useMetrics } from "./useMetrics.js";
import { API_BASE } from "./api.js";
import KpiCard from "./components/KpiCard.jsx";
import ChartCard from "./components/ChartCard.jsx";
import { IngestChart, BufferChart, StorageIoChart, CumulativeChart } from "./components/Charts.jsx";

const LABELS = {
  connecting: "Conectando…",
  live: "En vivo",
  stale: "Datos desactualizados",
  offline: "Sin conexión con la API",
};

const fmt = (v, d = 0) => (v == null ? "—" : Number(v).toLocaleString("es-MX", { maximumFractionDigits: d }));

export default function App() {
  const { rows, status, updatedAt } = useMetrics();
  const last = rows[rows.length - 1];
  const lastFlush = [...rows].reverse().find((r) => r.flush_event);
  const step = last ? last.batch_id : 0;

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>Monitor del Data Lakehouse</h1>
          <p className="sub">
            <span className={"pill " + status}><i />{LABELS[status]}</span>
            {last && <>Experimento <b>{last.run_id}</b></>}
            {updatedAt && <> · actualizado {updatedAt.toLocaleTimeString("es-MX")}</>}
          </p>
        </div>
      </header>

      {!API_BASE && (
        <div className="err">Falta configurar VITE_API_BASE_URL (ver .env.example).</div>
      )}

      <div className="cards">
        <KpiCard label="Lote actual" value={fmt(step)} color="#4f8cff" delay="0ms">
          <div className="hint">{fmt(rows.length)} lotes en pantalla · creciendo en vivo</div>
        </KpiCard>
        <KpiCard label="Throughput de ingesta" value={fmt(last?.payload_throughput_kb_s, 1)} unit="KB/s" color="#34c9a1" delay="90ms" />
        <KpiCard label="Archivos Parquet totales" value={fmt(last?.active_parquet_files)} color="#9b7bff" delay="180ms" />
        <KpiCard label="Latencia del último flush" value={fmt(lastFlush?.flush_duration_ms, 1)} unit="ms" color="#ff7a8a" delay="270ms" />
      </div>

      <div className="grid">
        <ChartCard title="Gráfica 1 · Ingesta" desc="Ancho de banda de ingesta (KB/s) por lote." delay="360ms">
          <IngestChart rows={rows} />
        </ChartCard>
        <ChartCard title="Gráfica 2 · Búfer" desc="Registros acumulados en memoria antes de cada volcado." delay="450ms">
          <BufferChart rows={rows} />
        </ChartCard>
        <ChartCard title="Gráfica 3 · Storage I/O" desc="Archivos emitidos por flush y su latencia." delay="540ms">
          <StorageIoChart rows={rows} />
        </ChartCard>
        <ChartCard title="Gráfica 4 · Acumulativo" desc="Archivos Parquet y volumen de almacenamiento." delay="630ms">
          <CumulativeChart rows={rows} />
        </ChartCard>
      </div>
    </div>
  );
}
