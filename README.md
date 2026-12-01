# lakehouse-monitor

Dashboard web (Vite + React + Chart.js) que consume la API del extractor y se despliega en Cloudflare Pages con GitHub Actions.

**Tarjetas KPI:** paso actual (x/1200 con barra de progreso), eventos/s, archivos Parquet totales y latencia del último flush.
**Gráficas:** 1 Ingesta (eventos/s y KB/s) · 2 Búfer (diente de sierra) · 3 Storage I/O (barras de archivos por flush + puntos de latencia) · 4 Acumulativo (línea escalonada de archivos y KB).

## Cómo obtiene los datos

`src/useMetrics.js` carga `/api/metrics/history` una vez y cada `VITE_POLL_MS` ms consulta `/api/metrics/live`. Si hay pasos nuevos pide solo `history?after_step=N` y los agrega; si cambia el `run_id` o la simulación reinicia, recarga el historial. El indicador muestra: En vivo, Datos desactualizados (la API responde pero el Lakehouse falló) o Sin conexión.

## Ejecutar en local

```bash
# Terminal 1: la API en modo simulado (ver lakehouse-extractor)
MOCK_MODE=true uvicorn app.main:app --port 8080

# Terminal 2
npm install
npm run dev        # http://localhost:5173 (usa .env.development)
```

## Despliegue automático (GitHub Actions → Cloudflare Pages)

1. En Cloudflare: Workers & Pages → crea un proyecto de Pages (de tipo "Direct Upload") y anota su nombre.
2. Crea un API Token con permiso **Cloudflare Pages: Edit** y anota tu **Account ID**.
3. En GitHub → Settings → Secrets and variables → Actions:
   - Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
   - Variables: `CF_PAGES_PROJECT` (nombre del proyecto) y `VITE_API_BASE_URL` (ej. `https://metrics-api.tudominio.com`)
4. Haz push a `main`: el workflow `.github/workflows/deploy.yml` compila y publica. El sitio queda en `https://<proyecto>.pages.dev`.
5. Pon ese dominio en `CORS_ORIGINS` del extractor.

Los pasos 1 y 2 y el uso del dominio público dependen de tu cuenta de Cloudflare y de la configuración del túnel que te dé tu asesor.
