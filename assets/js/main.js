// assets/js/main.js
import { getBaseIndicators, getCurrencySeries } from './fetchData.js';
import { drawLineChart } from './chartHandler.js';

// ------------------- DICCIONARIO DE NOMBRES BONITOS -------------------
const NAMES = {
  dolar: 'Dólar (USD)',
  euro: 'Euro (EUR)',
  uf: 'Unidad de Fomento (UF)',
  utm: 'Unidad Tributaria Mensual (UTM)',
  bitcoin: 'Bitcoin (BTC)'
};

// ------------------- EXCLUSIONES -------------------
// Quitamos IPC, TPM y otros que no queremos mostrar
const EXCLUIDAS = [
  'ipc',
  'tpm',
  'tpc',
  'libra_cobre',
  'tasa_desempleo',
  'imacec',
  'ivp'
];

// ------------------- REFERENCIAS AL DOM -------------------
const currencySelect = document.getElementById('currency');
const amountInput = document.getElementById('amount');
const convertBtn = document.getElementById('convertBtn');
const resultDiv = document.getElementById('result');
const errorDiv = document.getElementById('error');

let baseData = null;

// ------------------- FUNCIONES AUXILIARES -------------------
function showError(msg) {
  errorDiv.textContent = msg;
  resultDiv.textContent = '';
}

function clearError() {
  errorDiv.textContent = '';
}

function tieneDatosMoneda(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (obj.valor !== undefined && obj.valor !== null) return true;
  if (Array.isArray(obj.serie) && obj.serie.length > 0) return true;
  return false;
}

// ------------------- INICIALIZACIÓN -------------------
async function init() {
  resultDiv.textContent = '';
  errorDiv.textContent = '';

  try {
    baseData = await getBaseIndicators();
    const data = baseData?.data;
    if (!data || typeof data !== 'object') {
      showError('No se encontraron datos de indicadores.');
      return;
    }

    currencySelect.innerHTML = '';

    const permitidas = Object.keys(data)
      .filter(k => !EXCLUIDAS.includes(k) && tieneDatosMoneda(data[k]));

    if (!permitidas.length) {
      showError('No hay tipos de cambio disponibles.');
      return;
    }

    const preferencia = ['dolar', 'euro', 'uf', 'utm', 'bitcoin'];
    permitidas.sort((a, b) => {
      const ia = preferencia.indexOf(a);
      const ib = preferencia.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Selecciona una moneda...';
    placeholder.disabled = true;
    placeholder.selected = true;
    currencySelect.appendChild(placeholder);

    permitidas.forEach(key => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = NAMES[key] ?? data[key]?.nombre ?? key;
      currencySelect.appendChild(opt);
    });

  } catch (err) {
    showError(err?.message ?? String(err));
  }
}

// ------------------- EVENTO CONVERTIR -------------------
convertBtn.addEventListener('click', async () => {
  clearError();
  resultDiv.textContent = '';

  const clp = Number(amountInput.value);
  if (!clp || clp <= 0) {
    showError('Ingresa un monto CLP válido mayor a 0.');
    return;
  }

  const key = currencySelect.value;
  if (!key) {
    showError('Selecciona una moneda.');
    return;
  }

  try {
    const resp = await getCurrencySeries(key, baseData);
    const currencyData = resp?.data ?? baseData?.data?.[key];
    if (!currencyData) throw new Error('No se encontró información de la moneda seleccionada.');

    let valor = Number(currencyData.valor);
    if ((!valor || isNaN(valor)) && Array.isArray(currencyData.serie) && currencyData.serie.length > 0) {
      valor = Number(currencyData.serie[0].valor);
    }
    if ((!valor || isNaN(valor)) && baseData?.data?.[key]?.serie?.length) {
      valor = Number(baseData.data[key].serie[0].valor);
    }

    if (!valor || isNaN(valor)) throw new Error('No se encontró el valor actual de la moneda.');

    const converted = clp / valor;
    const monedaLabel = NAMES[key] ?? key.toUpperCase();
    resultDiv.innerHTML = `${clp.toLocaleString('es-CL')} CLP = <strong>${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${monedaLabel}</strong>`;

    let serie = Array.isArray(currencyData.serie) ? currencyData.serie : (Array.isArray(currencyData.series) ? currencyData.series : []);
    if ((!Array.isArray(serie) || serie.length === 0) && baseData?.data?.[key]?.serie?.length) {
      serie = baseData.data[key].serie;
    }

    if (Array.isArray(serie) && serie.length > 0) {
      drawLineChart('historyChart', serie, NAMES[key] ?? key);
    } else {
      showError('No hay datos de serie histórica para mostrar el gráfico.');
    }
  } catch (err) {
    showError(err?.message ?? String(err));
  }
});

// ------------------- INICIALIZAR -------------------
init();

