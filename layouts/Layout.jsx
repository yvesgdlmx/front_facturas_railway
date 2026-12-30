import { useState } from 'react';
import PropTypes from 'prop-types';
import { FiLogOut, FiUsers, FiTruck, FiArchive } from 'react-icons/fi';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { FiMenu, FiX, FiSearch, FiMaximize, FiMinimize, FiSidebar, FiChevronsLeft, FiChevronDown } from 'react-icons/fi';
import { PiCalendarDotsDuotone, PiChartBarDuotone, PiChartPieSliceDuotone } from 'react-icons/pi';
import IconoRecibo from '../components/IconoRecibo';

const ReciboCobrado = () => <IconoRecibo cobrado />;
const ReciboPendiente = () => <IconoRecibo cobrado={false} />;

const grupos = [
  {
    titulo: 'Envíos',
    enlaces: [
      ['/envios', 'Preparar envío', FiTruck],
      ['/envios/historial', 'Historial de envíos', FiArchive]
    ]
  },
  {
    titulo: 'Facturación',
    enlaces: [
      ['/', 'Cobrados', ReciboCobrado],
      ['/facturacion-ink-nocobrados', 'No cobrados', ReciboPendiente]
    ]
  },
  {
    titulo: 'Reportes',
    enlaces: [
      ['/facturacion-ink-agrupacion-diaria', 'Agrupación diaria', PiCalendarDotsDuotone],
      ['/facturacion-ink-resumen-mensual', 'Resumen mensual', PiChartBarDuotone],
      ['/facturacion-ink-mermas', 'Mermas', PiChartPieSliceDuotone]
    ]
  }
];
const enlaceUsuarios = ['/usuarios', 'Usuarios', FiUsers];

const Layout = ({ cuenta, salir, aviso }) => {
  const esAdmin = cuenta.rol === 'admin';
  const reportes = grupos.flatMap(grupo => grupo.enlaces);
  if (esAdmin) reportes.push(enlaceUsuarios);
  const { pathname } = useLocation();
  const [abierto, abrir] = useState(false);
  const [amplio, ampliar] = useState(false);
  const [compacto, contraer] = useState(false);
  const accion = compacto ? 'Expandir menú lateral' : 'Contraer menú lateral';
  const [texto, buscar] = useState('');
  const normalizar = valor => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const resultados = reportes.filter(([,nombre]) => normalizar(nombre).includes(normalizar(texto.trim())));
  const cerrar = () => { abrir(false); buscar(''); };
  const enlace = ([ruta, nombre, Icono]) => (
    <NavLink key={ruta} to={ruta} end onClick={cerrar} title={nombre} aria-label={nombre}>
      <Icono aria-hidden="true" /><span className="nombre">{nombre}</span>
    </NavLink>
  );
  return (
    <div className={`aplicacion${amplio ? ' amplio' : ''}${compacto ? ' compacto' : ''}`} onKeyDown={e => e.key === 'Escape' && cerrar()}>
      {abierto && <button aria-label="Cerrar menú" className="fondo" onClick={cerrar} />}
      <aside className={abierto ? 'abierto' : ''}>
        <div className="marca">
          <img src="/img/satx-lab.svg#sidebar" alt="SATX LAB" />
          <button className="menu" aria-label="Cerrar" onClick={cerrar}><FiX /></button>
        </div>
        <nav id="menu-lateral" aria-label="Reportes INK">
          {grupos.map(({ titulo, enlaces }) => (
            <details key={titulo + compacto + (enlaces.some(([ruta]) => ruta === pathname) ? pathname : '')} open>
              <summary>{titulo}<FiChevronDown aria-hidden="true" /></summary>
              {enlaces.map(enlace)}
            </details>
          ))}
          {esAdmin && <div className="enlace-admin">{enlace(enlaceUsuarios)}</div>}
        </nav>
        <button className="contraer" aria-label={accion} title={accion} aria-expanded={!compacto}
          aria-controls="menu-lateral" onClick={() => contraer(valor => !valor)}>
          <FiSidebar aria-hidden="true" />
          {!compacto && <><span>Contraer menú</span><FiChevronsLeft aria-hidden="true" /></>}
        </button>
      </aside>
      <header>
        <button className="menu" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => abrir(true)}><FiMenu /></button>
        <div className="buscador" onBlur={e => !e.currentTarget.contains(e.relatedTarget) && buscar('')}>
          <label className="buscar"><FiSearch /><input type="search" placeholder="Buscar reportes..." aria-label="Buscar reportes" value={texto} onChange={e => buscar(e.target.value)} /></label>
          {texto && <div className="resultados">{resultados.length ? resultados.map(enlace) : 'Sin resultados'}</div>}
        </div>
        <button className="utilidad ampliar" title="Alternar menú lateral" aria-label="Alternar menú lateral" aria-pressed={amplio} onClick={() => ampliar(!amplio)}>{amplio ? <FiMinimize /> : <FiMaximize />}</button>
        <div className="identidad"><strong>{cuenta.nombre}</strong><span>{esAdmin ? 'Administrador' : 'Usuario'}</span></div>
        <button className="utilidad salir" onClick={salir} title="Cerrar sesión" aria-label="Cerrar sesión"><FiLogOut /></button>
      </header>
      <main>{aviso && <p role="alert">{aviso}</p>}<Outlet /></main>
    </div>
  );
};
Layout.propTypes = {
  cuenta: PropTypes.shape({ nombre: PropTypes.string, rol: PropTypes.string }).isRequired,
  salir: PropTypes.func.isRequired,
  aviso: PropTypes.string
};
export default Layout;
