// assets/js/fetchData.js
export const API_BASE = 'https://mindicador.cl/api';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} - ${res.statusText}`);
  return res.json();
}


export async function getBaseIndicators() {
  try {
    const data = await fetchJson(API_BASE + '/');
    return { source: 'api', data };
  } catch (err) {
    console.warn('API principal falló, usando respaldo local:', err);
    // fallback local file 
    try {
      const local = await fetchJson('./assets/data/apoyo.json');
      return { source: 'local', data: local };
    } catch (localErr) {
      throw new Error('No se pudo obtener datos ni desde la API ni desde el JSON local: ' + localErr.message);
    }
  }
}

export async function getCurrencySeries(key, baseData) {
  try {
    const data = await fetchJson(`${API_BASE}/${key}`);
    return { source: 'api', data };
  } catch (err) {
    console.warn(`No se pudo fetch /api/${key}, intentando usar baseData:`, err);
    // intentar obtener serie desde baseData.data[key].serie
    if (baseData && baseData.data && baseData.data[key] && baseData.data[key].serie) {
      return { source: 'local', data: baseData.data[key] };
    }
    throw new Error(`No se pudo obtener serie histórica para "${key}".`);
  }
}
