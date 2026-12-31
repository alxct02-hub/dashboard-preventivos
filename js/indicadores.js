// js/indicadores.js — Indicadores mensuales de mantenimiento preventivo

const INDICADOR_CATEGORIAS = {
  ollas: { label: 'A = Ollas (RC)', grupo: 'ollasBombas' },
  bombas: { label: 'B = Bombas (BC)', grupo: 'ollasBombas' },
  generadores: { label: 'A = Generadores (PG)', grupo: 'equiposAlternos' },
  trascavos: { label: 'B = Trascavos y retros (TV)', grupo: 'equiposAlternos' },
  plantas: { label: 'C = Plantas (PC)', grupo: 'equiposAlternos' },
  buggys: { label: 'D = Buggys', grupo: 'equiposAlternos' },
};

function renderIndicadoresMensuales() {
  const contenedor = document.getElementById('indicadoresMensualesContenido');
  const badge = document.getElementById('indicadoresAnioBadge');
  const selMesIndicadores = document.getElementById('indicadoresMesFilter');
  if (!contenedor) return;

  const anioSeleccionado = document.getElementById('anioFilter')?.value || '';
  _actualizarOpcionesMesIndicadores(anioSeleccionado);

  const mesSeleccionado = selMesIndicadores?.value || '';
  if (!mesSeleccionado) {
    contenedor.innerHTML = '<div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center text-gray-400">Selecciona un mes para consultar sus indicadores.</div>';
    if (badge) badge.textContent = anioSeleccionado ? `Año ${anioSeleccionado}` : 'Todos los años';
    return;
  }

  const filas = APP.clasificadosFiltrados.filter(r =>
    (!anioSeleccionado || normalizarAño(getValue(r, 'Año')) === anioSeleccionado) &&
    mesAñoKey(r) === mesSeleccionado
  );

  if (badge) badge.textContent = mesSeleccionado;
  if (filas.length === 0) {
    contenedor.innerHTML = '<div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center text-gray-400">No hay servicios para el mes seleccionado.</div>';
    return;
  }

  contenedor.innerHTML = _renderIndicadorMes(mesSeleccionado, filas);
}

function _actualizarOpcionesMesIndicadores(anioSeleccionado) {
  const selMesIndicadores = document.getElementById('indicadoresMesFilter');
  if (!selMesIndicadores) return;
  const mesActual = selMesIndicadores.value;
  const meses = [...new Set(APP.clasificadosFiltrados
    .filter(r => !anioSeleccionado || normalizarAño(getValue(r, 'Año')) === anioSeleccionado)
    .map(mesAñoKey)
    .filter(Boolean))]
    .sort((a, b) => sortMesAño(b, a));
  selMesIndicadores.innerHTML = '<option value="">Selecciona un mes</option>' +
    meses.map(m => `<option value="${m}">${m}</option>`).join('');
  selMesIndicadores.value = meses.includes(mesActual) ? mesActual : '';
}

function _renderIndicadorMes(mes, filas) {
  const ollasBombas = _calcularGrupo(filas, ['ollas', 'bombas']);
  const equiposAlternos = _calcularGrupo(filas, ['generadores', 'trascavos', 'plantas', 'buggys']);
  const [nombreMes, año] = mes.split('/');
  const tituloMes = `${nombreMes}/${normalizarAño(año)}`;

  return `
    <section class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
      <div class="p-5 border-b bg-gray-50 flex items-center gap-3">
        <i class="ti ti-calendar-stats text-xl" style="color:var(--navy)"></i>
        <h3 class="font-bold text-lg" style="color:var(--navy)">${_textoIndicador(tituloMes)}</h3>
      </div>
      <div class="p-5 space-y-8">
        ${_renderGrupoOllasBombas(ollasBombas)}
        ${_renderGrupoAlternos(equiposAlternos)}
      </div>
    </section>`;
}

function _calcularGrupo(filas, categorias) {
  const registros = {};
  const incluirUbicacion = categorias.some(categoria => ['generadores', 'trascavos', 'plantas', 'buggys'].includes(categoria));
  categorias.forEach(categoria => {
    const categoriaFilas = filas.filter(r => _clasificarTipoIndicador(r) === categoria);
    const programados = categoriaFilas.length;
    const ejecutados = categoriaFilas.filter(r => r._cls.ejecutado).length;
    const tolerancia = categoriaFilas.filter(r => r._cls.tolerancia).length;
    const vencidos = categoriaFilas.filter(r => r._cls.vencido).length;
    const ok = ejecutados + tolerancia;
    registros[categoria] = {
      programados,
      ejecutados,
      tolerancia,
      toleranciaDetalles: categoriaFilas.filter(r => r._cls.tolerancia).map(r => _detalleEquipoIndicador(r, incluirUbicacion)),
      ok,
      vencidos,
      vencidosDetalles: categoriaFilas.filter(r => r._cls.vencido).map(r => _detalleEquipoIndicador(r, incluirUbicacion)),
      porcentaje: pct(ok, programados),
    };
  });

  const porcentajes = categorias
    .map(categoria => registros[categoria])
    .filter(registro => registro.programados > 0)
    .map(registro => registro.porcentaje);
  const promedio = porcentajes.length
    ? Math.round((porcentajes.reduce((suma, valor) => suma + valor, 0) / porcentajes.length) * 10) / 10
    : 0;

  return { registros, promedio };
}

function _renderGrupoOllasBombas(grupo) {
  const filas = ['ollas', 'bombas'].map(categoria => _renderFilaIndicador(categoria, grupo.registros[categoria], 'ollasBombas')).join('');
  return `
    <div>
      <h4 class="font-semibold text-gray-800 mb-3">1. Mantenimiento preventivo ollas–bombas (20%)</h4>
      <div class="overflow-x-auto">
        <table class="w-full text-sm min-w-[720px]">
          <thead style="background:var(--navy);color:white">
            <tr>
              <th class="p-3 text-left">Concepto</th>
              <th class="p-3 text-center">Programados</th>
              <th class="p-3 text-center">Ejecutados</th>
              <th class="p-3 text-center">En tolerancia</th>
              <th class="p-3 text-center">Vencidos</th>
              <th class="p-3 text-center">%</th>
            </tr>
          </thead>
          <tbody class="divide-y">${filas}</tbody>
          <tfoot>
            <tr class="font-bold" style="background:#f8fafc;color:#1e3a5f">
              <td class="p-3 text-left">Promedio (A+B)/2</td>
              <td colspan="4"></td>
              <td class="p-3 text-center">${_mostrarPorcentaje(grupo.promedio, grupo.promedio > 0)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      ${_renderCalificacion(grupo.promedio, 20)}
    </div>`;
}

function _renderGrupoAlternos(grupo) {
  const filas = ['generadores', 'trascavos', 'plantas', 'buggys'].map(categoria => _renderFilaIndicador(categoria, grupo.registros[categoria], 'equiposAlternos')).join('');
  return `
    <div>
      <h4 class="font-semibold text-gray-800 mb-3">2. Mantenimiento preventivo equipos alternos (20%)</h4>
      <div class="overflow-x-auto">
        <table class="w-full text-sm min-w-[620px]">
          <thead style="background:var(--navy);color:white">
            <tr>
              <th class="p-3 text-left">Concepto</th>
              <th class="p-3 text-center">Programados</th>
              <th class="p-3 text-center">OK</th>
              <th class="p-3 text-center">Vencidos</th>
              <th class="p-3 text-center">%</th>
            </tr>
          </thead>
          <tbody class="divide-y">${filas}</tbody>
          <tfoot>
            <tr class="font-bold" style="background:#f8fafc;color:#1e3a5f">
              <td class="p-3 text-left">Promedio</td>
              <td colspan="3"></td>
              <td class="p-3 text-center">${_mostrarPorcentaje(grupo.promedio, grupo.promedio > 0)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      ${_renderCalificacion(grupo.promedio, 20)}
    </div>`;
}

function _renderFilaIndicador(categoria, registro, grupo) {
  const concepto = INDICADOR_CATEGORIAS[categoria].label;
  if (grupo === 'ollasBombas') {
    return `<tr class="hover:bg-gray-50">
      <td class="p-3 font-medium">${concepto}</td>
      <td class="p-3 text-center">${registro.programados}</td>
      <td class="p-3 text-center text-green-700">${registro.ejecutados}</td>
      <td class="p-3 text-center text-amber-600">${_detalleCantidadIndicador(registro.tolerancia, registro.toleranciaDetalles)}</td>
      <td class="p-3 text-center text-red-600">${_detalleCantidadIndicador(registro.vencidos, registro.vencidosDetalles)}</td>
      <td class="p-3 text-center font-bold">${_mostrarPorcentaje(registro.porcentaje, registro.programados > 0)}</td>
    </tr>`;
  }

  return `<tr class="hover:bg-gray-50">
    <td class="p-3 font-medium">${concepto}</td>
    <td class="p-3 text-center">${registro.programados}</td>
    <td class="p-3 text-center text-green-700">${registro.ok}</td>
    <td class="p-3 text-center text-red-600">${_detalleCantidadIndicador(registro.vencidos, registro.vencidosDetalles)}</td>
    <td class="p-3 text-center font-bold">${_mostrarPorcentaje(registro.porcentaje, registro.programados > 0)}</td>
  </tr>`;
}

function _detalleEquipoIndicador(row, incluirUbicacion) {
  const equipo = getValue(row, 'Economico') || getValue(row, 'Equipo') || '—';
  const ubicacion = incluirUbicacion ? getValue(row, 'Ubicación') : '';
  return _textoIndicador([equipo, ubicacion].filter(Boolean).join(', '));
}

function _detalleCantidadIndicador(cantidad, detalles) {
  if (!cantidad) return '0';
  return detalles.length ? `${cantidad} (${detalles.join(', ')})` : String(cantidad);
}

function _renderCalificacion(promedio, puntosMaximos) {
  const aporte = Math.round((promedio * puntosMaximos / 100) * 10) / 10;
  return `<p class="mt-3 text-sm text-gray-700">Calificación: <strong>${_mostrarPorcentaje(promedio, promedio > 0)}</strong>; aporta <strong>${aporte} de ${puntosMaximos} puntos</strong>.</p>`;
}

function _mostrarPorcentaje(valor, tieneDatos) {
  return tieneDatos ? fmtPct(valor) : 'sin programa';
}

function _clasificarTipoIndicador(row) {
  const texto = [getValue(row, 'Tipo'), getValue(row, 'Economico'), getValue(row, 'Equipo')]
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();

  if (/\bOLLAS?\b|\bRC\d/.test(texto)) return 'ollas';
  if (/\bBOMBAS?\b|\bBC\d/.test(texto)) return 'bombas';
  if (/\bGENERADORES?\b|\bPG\d/.test(texto)) return 'generadores';
  if (/\bTRASCAVOS?\b|\bRETROS?\b|\bTV\d/.test(texto)) return 'trascavos';
  if (/\bPLANTAS?\b|\bPC\d/.test(texto)) return 'plantas';
  if (/\bBUGGYS?\b/.test(texto)) return 'buggys';
  return '';
}

function _textoIndicador(valor) {
  return String(valor).replace(/[&<>"']/g, caracter => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[caracter]));
}
