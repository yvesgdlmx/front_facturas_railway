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
    titulo: 'Shipments',
    enlaces: [
      ['/envios', 'Prepare shipment', FiTruck],
      ['/envios/historial', 'Shipment history', FiArchive]
    ]
  },
  {
    titulo: 'Billing',
    enlaces: [
      ['/', 'Paid', ReciboCobrado],
      ['/facturacion-ink-nocobrados', 'Unpaid', ReciboPendiente]
    ]
  },
  {
    titulo: 'Reports',
    enlaces: [
      ['/facturacion-ink-agrupacion-diaria', 'Daily summary', PiCalendarDotsDuotone],
      ['/facturacion-ink-resumen-mensual', 'Monthly summary', PiChartBarDuotone],
      ['/facturacion-ink-mermas', 'Breakage', PiChartPieSliceDuotone]
    ]
  }
];
const enlaceUsuarios = ['/usuarios', 'Users', FiUsers];

const Layout = ({ cuenta, salir, aviso }) => {
  const esAdmin = cuenta.rol === 'admin';
  const reportes = grupos.flatMap(grupo => grupo.enlaces);
  if (esAdmin) reportes.push(enlaceUsuarios);
  const { pathname } = useLocation();
  const [abierto, abrir] = useState(false);
  const [amplio, ampliar] = useState(false);
  const [compacto, contraer] = useState(false);
  const accion = compacto ? 'Expand sidebar' : 'Collapse sidebar';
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
      {abierto && <button aria-label="Close menu" className="fondo" onClick={cerrar} />}
      <aside className={abierto ? 'abierto' : ''}>
        <div className="marca">
          <img src="/img/satx-lab.svg#sidebar" alt="SATX LAB" />
          <button className="menu" aria-label="Close" onClick={cerrar}><FiX /></button>
        </div>
        <nav id="menu-lateral" aria-label="SATX LAB reports">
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
          {!compacto && <><span>Collapse menu</span><FiChevronsLeft aria-hidden="true" /></>}
        </button>
      </aside>
      <header>
        <button className="menu" aria-label="Open menu" aria-expanded={abierto} onClick={() => abrir(true)}><FiMenu /></button>
        <div className="buscador" onBlur={e => !e.currentTarget.contains(e.relatedTarget) && buscar('')}>
          <label className="buscar"><FiSearch /><input type="search" placeholder="Search reports..." aria-label="Search reports" value={texto} onChange={e => buscar(e.target.value)} /></label>
          {texto && <div className="resultados">{resultados.length ? resultados.map(enlace) : 'No results'}</div>}
        </div>
        <button className="utilidad ampliar" title="Toggle sidebar" aria-label="Toggle sidebar" aria-pressed={amplio} onClick={() => ampliar(!amplio)}>{amplio ? <FiMinimize /> : <FiMaximize />}</button>
        <div className="identidad"><strong>{cuenta.nombre}</strong><span>{esAdmin ? 'Administrator' : 'User'}</span></div>
        <button className="utilidad salir" onClick={salir} title="Sign out" aria-label="Sign out"><FiLogOut /></button>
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
