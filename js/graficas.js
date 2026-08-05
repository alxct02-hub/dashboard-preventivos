// js/graficas.js — Graficas: gráficas existentes + FASE 5 tendencia mensual

function Graficas() {
  Object.values(APP.charts).forEach(c => c && c.destroy());
  APP.charts = {};

  _graficaTipoEquipo();
  _graficaTipoMantenimiento();
  _graficaProveedor();
  _graficaPlanta();
  _graficaTendencia(); // FASE 5
}

function _graficaTipoEquipo() {
  const data = {};
  APP.filteredData.forEach(r => {
    const t = getValue(r, 'Tipo') || 'Sin tipo';
    data[t] = (data[t] || 0) + 1;
  });
  APP.charts.tipoEquipo = new Chart(document.getElementById('chartTipoEquipo'), {
    type: 'bar',
    data: {
      labels: Object.keys(data),
      datasets: [{ label: 'Cantidad', data: Object.values(data), backgroundColor: '#3b82f6', borderRadius: 4 }]
    },
    options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
  });
}

function _graficaTipoMantenimiento() {
  const data = {};
  APP.filteredData.forEach(r => {
    const t = getValue(r, 'Tipo mtto') || 'N/A';
    data[t] = (data[t] || 0) + 1;
  });
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  APP.charts.tipoMtto = new Chart(document.getElementById('chartTipoMantenimiento'), {
    type: 'pie',
    data: {
      labels: Object.keys(data).map(k => `${k} (${((data[k] / total) * 100).toFixed(1)}%)`),
      datasets: [{ data: Object.values(data), backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#6366f1'] }]
    },
    options: { responsive: true, plugins: { legend: { position: 'right', labels: { font: { size: 12 } } } } }
  });
}

function _graficaProveedor() {
  const data = {};
  APP.filteredData.forEach(r => {
    const t = getValue(r, 'Taller') || 'Sin asignar';
    data[t] = (data[t] || 0) + 1;
  });
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  APP.charts.proveedor = new Chart(document.getElementById('chartProveedor'), {
    type: 'doughnut',
    data: {
      labels: Object.keys(data).map(k => `${k} (${((data[k] / total) * 100).toFixed(1)}%)`),
      datasets: [{ data: Object.values(data), backgroundColor: ['#22c55e', '#eab308', '#ef4444', '#3b82f6', '#a855f7', '#6366f1'] }]
    },
    options: { responsive: true, plugins: { legend: { position: 'right', labels: { font: { size: 12 } } } } }
  });
}

function _graficaPlanta() {
  const data = {};
  APP.filteredData.forEach(r => {
    const p = getValue(r, 'Ubicación') || 'Sin planta';
    data[p] = (data[p] || 0) + 1;
  });
  APP.charts.planta = new Chart(document.getElementById('chartPlanta'), {
    type: 'bar',
    data: {
      labels: Object.keys(data),
      datasets: [{ label: 'Servicios', data: Object.values(data), backgroundColor: '#6366f1', borderRadius: 4 }]
    },
    options: { responsive: true, indexAxis: 'y', plugins: { legend: { display: false } } }
  });
}

// Tendencia mensual — Servicios Tipo C por tipo de unidad (Programados vs Ejecutados)
function _graficaTendencia() {
  const tipoCData = APP.clasificadosFiltrados.filter(r => {
    const t = getValue(r, 'Tipo mtto').trim().toUpperCase();
    return t === 'C' || t.includes('TIPO C');
  });

  const meses = [...new Set(tipoCData.map(mesAñoKey).filter(Boolean))].sort(sortMesAño);

  if (meses.length === 0) {
    APP.charts.tendencia = new Chart(document.getElementById('chartTendencia'), {
      type: 'bar',
      data: { labels: [], datasets: [] },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          subtitle: { display: true, text: 'No hay servicios Tipo C en los datos filtrados', padding: { top: 20 } }
        }
      }
    });
    return;
  }

  const tiposUnidad = [...new Set(tipoCData.map(r => getValue(r, 'Tipo') || 'Sin tipo'))].sort();
  const palette = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6', '#f97316', '#84cc16'];

  const datasets = [];
  tiposUnidad.forEach((tipo, i) => {
    const color = palette[i % palette.length];
    datasets.push({
      label: `${tipo} - Programados`,
      data: meses.map(m => tipoCData.filter(r =>
        mesAñoKey(r) === m && (getValue(r, 'Tipo') || 'Sin tipo') === tipo
      ).length),
      backgroundColor: color,
      stack: 'Programados',
      borderRadius: 2,
    });
    datasets.push({
      label: `${tipo} - Ejecutados`,
      data: meses.map(m => tipoCData.filter(r =>
        mesAñoKey(r) === m && (getValue(r, 'Tipo') || 'Sin tipo') === tipo && r._cls.ejecutado
      ).length),
      backgroundColor: color + '99',
      stack: 'Ejecutados',
      borderRadius: 2,
    });
  });

  APP.charts.tendencia = new Chart(document.getElementById('chartTendencia'), {
    type: 'bar',
    data: { labels: meses, datasets },
    options: {
      responsive: true,
      interaction: { mode: 'index' },
      scales: {
        x: { stacked: true },
        y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Servicios Tipo C' } }
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 11 },
            boxWidth: 14,
            generateLabels: (chart) =>
              chart.data.datasets
                .map((ds, i) => ({
                  text: ds.label.replace(' - Programados', ''),
                  fillStyle: ds.backgroundColor,
                  strokeStyle: ds.backgroundColor,
                  lineWidth: 0,
                  hidden: ds.hidden,
                  index: i,
                }))
                .filter((_, i) => i % 2 === 0),
          },
          onClick: (e, item, legend) => {
            const chart = legend.chart;
            const progIdx = item.index;
            const ejecIdx = progIdx + 1;
            const hidden = !chart.data.datasets[progIdx].hidden;
            chart.data.datasets[progIdx].hidden = hidden;
            if (chart.data.datasets[ejecIdx]) chart.data.datasets[ejecIdx].hidden = hidden;
            chart.update();
          },
        },
        tooltip: {
          callbacks: {
            afterTitle: (items) => {
              const mes = items[0].label;
              const prog = tipoCData.filter(r => mesAñoKey(r) === mes).length;
              const ejec = tipoCData.filter(r => mesAñoKey(r) === mes && r._cls.ejecutado).length;
              return [
                '',
                `Total programados: ${prog}`,
                `Ejecutados: ${ejec}`,
                `Reprogramados: ${prog - ejec}`,
                `Cumplimiento: ${fmtPct(pct(ejec, prog))}`,
              ];
            },
          },
        },
      },
    },
  });
}
