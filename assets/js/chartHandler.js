// assets/js/chartHandler.js
let _chart = null;

export function drawLineChart(canvasId, series, label = 'Valor') {
  const ctx = document.getElementById(canvasId).getContext('2d');

  // preparar datos:
  const slice = series.slice(0, 10).reverse(); 
  const labels = slice.map(s => {
    const d = new Date(s.fecha);
    // formato legible: dd/mm
    return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
  });
  const data = slice.map(s => Number(s.valor.toFixed(2)));

  // destruir si existía
  if (_chart) {
    _chart.destroy();
    _chart = null;
  }

  _chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label,
        data,
        fill: false,
        tension: 0.25,
        pointRadius: 4,
        pointHoverRadius: 6,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        x: { display: true },
        y: {
          display: true,
          beginAtZero: false,
          ticks: { precision: 0 }
        }
      }
    }
  });
}

