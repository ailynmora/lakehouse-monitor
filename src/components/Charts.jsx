import "../chartSetup.js";
import { Line, Chart } from "react-chartjs-2";
import { COLORS, baseOptions, pts, xScale, yScale, dynRadius, barWidth } from "../chartSetup.js";

const line = (label, data, color, extra = {}) => ({
  label, data, borderColor: color, backgroundColor: color + "26",
  borderWidth: 2, pointRadius: dynRadius(), tension: 0.25, ...extra,
});

// Gráfica 1: ingesta (ancho de banda en KB/s)
export function IngestChart({ rows }) {
  const data = {
    datasets: [
      line("Throughput (KB/s)", pts(rows, "payload_throughput_kb_s"), COLORS.blue, { fill: true }),
    ],
  };
  const options = { ...baseOptions, scales: { x: xScale, y: yScale("KB / s") } };
  return <Line data={data} options={options} />;
}

// Gráfica 2: búfer en diente de sierra
export function BufferChart({ rows }) {
  const data = {
    datasets: [
      line("Registros en búfer", pts(rows, "buffer_occupancy_records"), COLORS.violet, { fill: true, tension: 0 }),
    ],
  };
  const options = { ...baseOptions, scales: { x: xScale, y: yScale("Registros en memoria") } };
  return <Line data={data} options={options} />;
}

// Gráfica 3: Storage I/O (barras de archivos por flush + puntos de latencia)
export function StorageIoChart({ rows }) {
  const isFlush = (r) => r.flush_event;
  const data = {
    datasets: [
      {
        type: "bar", label: "Archivos emitidos (delta)", yAxisID: "y",
        data: pts(rows, "files_flushed_delta", isFlush),
        backgroundColor: COLORS.mint + "cc", barThickness: barWidth(rows),
      },
      {
        type: "line", label: "Latencia del flush (ms)", yAxisID: "y1",
        data: pts(rows, "flush_duration_ms", isFlush),
        showLine: false, pointRadius: 5, pointBackgroundColor: COLORS.coral, borderColor: COLORS.coral,
      },
    ],
  };
  const options = {
    ...baseOptions,
    scales: {
      x: xScale,
      y: yScale("Archivos por flush", { ticks: { precision: 0 } }),
      y1: yScale("Latencia (ms)", { position: "right", grid: { drawOnChartArea: false } }),
    },
  };
  return <Chart type="bar" data={data} options={options} />;
}

// Gráfica 4: acumulados (línea escalonada, doble eje)
export function CumulativeChart({ rows }) {
  const data = {
    datasets: [
      line("Archivos Parquet", pts(rows, "active_parquet_files"), COLORS.violet, { stepped: true, yAxisID: "y", tension: 0 }),
      line("Almacenamiento (KB)", pts(rows, "total_storage_kb"), COLORS.amber, { stepped: true, yAxisID: "y1", tension: 0 }),
    ],
  };
  const options = {
    ...baseOptions,
    scales: {
      x: xScale,
      y: yScale("Archivos", { ticks: { precision: 0 } }),
      y1: yScale("KB", { position: "right", grid: { drawOnChartArea: false } }),
    },
  };
  return <Line data={data} options={options} />;
}
