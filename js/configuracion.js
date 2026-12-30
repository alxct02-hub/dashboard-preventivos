// js/configuracion.js — Configuracion: filtros y selectores

function Configuracion() {
  const años = [...new Set(APP.allData.map(r => normalizarAño(getValue(r, 'Año'))).filter(Boolean))]
    .sort((a, b) => Number(b) - Number(a));

  document.getElementById('anioFilter').innerHTML =
    '<option value="">Todos los años</option>' +
    años.map(año => `<option value="${año}">${año}</option>`).join('');

  actualizarOpcionesMes();

  const plantas = [...new Set(APP.allData.map(r => getValue(r, 'Ubicación')).filter(Boolean))].sort();
  document.getElementById('plantaFilter').innerHTML =
    '<option value="">Todas las plantas</option>' +
    plantas.map(p => `<option value="${p}">${p}</option>`).join('');

  const tipos = [...new Set(APP.allData.map(r => getValue(r, 'Tipo')).filter(Boolean))].sort();
  document.getElementById('tipoFilter').innerHTML =
    '<option value="">Todos los tipos</option>' +
    tipos.map(t => `<option value="${t}">${t}</option>`).join('');

  const talleres = [...new Set(APP.allData.map(r => getValue(r, 'Taller')).filter(Boolean))].sort();
  document.getElementById('tallerFilter').innerHTML =
    '<option value="">Todos los talleres</option>' +
    talleres.map(t => `<option value="${t}">${t}</option>`).join('');

  ['anioFilter', 'mesFilter', 'plantaFilter', 'tipoFilter', 'tallerFilter'].forEach(id => {
    const el = document.getElementById(id);
    el.removeEventListener('change', filterAndRender);
    el.addEventListener('change', filterAndRender);
  });
}

function actualizarOpcionesMes() {
  const anio = document.getElementById('anioFilter')?.value || '';
  const mesSeleccionado = document.getElementById('mesFilter')?.value || '';
  const meses = [...new Set(APP.allData.map(mesAñoKey).filter(Boolean))]
    .filter(mes => !anio || normalizarAño(mes.split('/')[1]) === anio)
    .sort(sortMesAño);
  const mesFilter = document.getElementById('mesFilter');

  if (!mesFilter) return;
  mesFilter.innerHTML =
    '<option value="">Todos los meses</option>' +
    meses.map(mes => `<option value="${mes}">${mes}</option>`).join('');
  mesFilter.value = meses.includes(mesSeleccionado) ? mesSeleccionado : '';
}

function filterAndRender(event) {
  if (event?.target?.id === 'anioFilter') actualizarOpcionesMes();

  const anio   = document.getElementById('anioFilter').value;
  const mes    = document.getElementById('mesFilter').value;
  const planta = document.getElementById('plantaFilter').value;
  const tipo   = document.getElementById('tipoFilter').value;
  const taller = document.getElementById('tallerFilter').value;

  APP.filteredData = APP.allData.filter(row =>
    (!anio   || normalizarAño(getValue(row, 'Año')) === anio) &&
    (!mes    || mesAñoKey(row) === mes) &&
    (!planta || getValue(row, 'Ubicación') === planta) &&
    (!tipo   || getValue(row, 'Tipo') === tipo) &&
    (!taller || getValue(row, 'Taller') === taller)
  );
  renderDashboard();

  if (event?.target?.id === 'anioFilter' && document.getElementById('tab-historial')?.classList.contains('active')) {
    inicializarFiltrosHistorial();
    filtrarHistorial();
  }
}

function resetFilters() {
  ['anioFilter', 'mesFilter', 'plantaFilter', 'tipoFilter', 'tallerFilter'].forEach(id => {
    document.getElementById(id).value = '';
  });
  actualizarOpcionesMes();
  APP.filteredData = [...APP.allData];
  renderDashboard();
}
