// SPDX-License-Identifier: AGPL-3.0-or-later
// Consulta a mesma grade usada pelo mapa, sem persistir coordenadas do GPS.
(function (root) {
  const radius = 6378137;

  function pixelAt(grid, lon, lat) {
    if (!grid || !Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) >= 85.051129) return null;
    const mx = radius * lon * Math.PI / 180;
    const my = radius * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
    const col = Math.floor((mx - grid.x0) / grid.res);
    const row = Math.floor((grid.y0 - my) / grid.res);
    if (col < 0 || row < 0 || col >= grid.w || row >= grid.h) return null;
    const j = (row * grid.w + col) * grid.nb;
    if (!grid.data[j + grid.bi.cls]) return null;
    const cls = grid.data[j + (grid.bi.raw ?? grid.bi.cls)];
    if (!cls) return null;
    return { col, row, j, cls, pcv: grid.data[j + grid.bi.pcv], dt: (grid.data[j + grid.bi.dt] - 128) / 10 };
  }

  function findCity(cities, lon, lat) {
    return (cities || []).find(city => {
      if (!city.bbox) return false;
      const [[west, south], [east, north]] = city.bbox;
      return lon >= west && lon <= east && lat >= south && lat <= north;
    });
  }

  function parseHash(hash) {
    if (!/^#-?\d/.test(hash)) return null;
    const parts = hash.slice(1).split('/');
    if (parts.length < 3 || parts.length > 5 || parts.some(p => p.trim() === '')) return null;
    const [zoom, lat, lon, bearing = 0, pitch = 0] = parts.map(Number);
    if (![zoom, lat, lon, bearing, pitch].every(Number.isFinite) || zoom < 0 || zoom > 24 || Math.abs(lat) > 85 || Math.abs(lon) > 180 || pitch < 0 || pitch > 70) return null;
    return { center: [lon, lat], zoom, bearing, pitch };
  }

  const api = { pixelAt, findCity, parseHash };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UrbclimaLocation = api;
})(typeof window === 'undefined' ? globalThis : window);
