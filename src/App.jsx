import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Layout from '../layouts/Layout';
import clienteAxios from '../config/clienteAxios';
import InkLogin from '../paginas/InkLogin';
import './index.css';

const InkUsuarios = lazy(() => import('../paginas/InkUsuarios'));
const InkEnvios = lazy(() => import('../paginas/InkEnvios'));
const InkHistorialEnvios = lazy(() => import('../paginas/InkHistorialEnvios'));

const InkResumenMensual = lazy(() => import('../paginas/InkResumenMensual'));
const InkCobrados = lazy(() => import('../paginas/InkCobrados'));
const InkNoCobrados = lazy(() => import('../paginas/InkNoCobrados'));
const InkFacturasPorDia = lazy(() => import('../paginas/InkFacturasPorDia'));
const InkMermas = lazy(() => import('../paginas/InkMermas'))

const leerToken = () => new URLSearchParams(window.location.hash.slice(1)).get('restablecer');

function App() {
  const [token, setToken] = useState(leerToken);
  useEffect(() => {
    const abrirEnlace = () => setToken(leerToken());
    window.addEventListener('hashchange', abrirEnlace);
    return () => window.removeEventListener('hashchange', abrirEnlace);
  }, []);
  useEffect(() => {
    if (token) window.history.replaceState(null, '', '/login');
  }, [token]);
  const [cuenta, setCuenta] = useState(null);
  const [cargando, verificar] = useState(true);
  const [aviso, informar] = useState('');

  useEffect(() => {
    const control = new AbortController();
    const interceptor = clienteAxios.interceptors.response.use(res => res, error => {
      if (error.response?.status === 401 && error.config.url !== '/usuarios/login') {
        setCuenta(null);
      }
      return Promise.reject(error);
    });
    clienteAxios.get('/usuarios/perfil', { signal: control.signal })
      .then(({ data }) => setCuenta(data))
      .catch(error => {
        if (!control.signal.aborted && error.response?.status !== 401) informar('No se pudo verificar la sesión.');
      })
      .finally(() => { if (!control.signal.aborted) verificar(false); });
    return () => {
      control.abort();
      clienteAxios.interceptors.response.eject(interceptor);
    };
  }, []);

  useEffect(() => {
    if (!cuenta) return;
    const timer = setTimeout(() => setCuenta(null), cuenta.vence - Date.now());
    return () => clearTimeout(timer);
  }, [cuenta]);

  const salir = async () => {
    try {
      await clienteAxios.post('/usuarios/logout');
      setCuenta(null);
      informar('');
    } catch (error) {
      if (error.response?.status !== 401) informar('No se pudo cerrar la sesión. Vuelve a intentarlo.');
    }
  };

  if (cargando) return <div className="verificando" role="status">Verificando sesión…</div>;
  if (token || !cuenta || cuenta.temporal) {
    return <InkLogin key={token ? 'recuperar' : cuenta?.id || 'login'} cuenta={token ? null : cuenta}
      token={token} terminar={cambio => {
        if (cambio) { setCuenta(null); informar('Contraseña actualizada. Inicia sesión con tu nueva contraseña.'); }
        setToken(null);
      }} aviso={aviso} salir={salir}
      alEntrar={datos => { informar(''); setCuenta(datos); }} />;
  }
  return (
    <Router>
      <Suspense fallback={<div>Cargando...</div>}>
        <Routes>
          <Route path='/' element={<Layout cuenta={cuenta} salir={salir} aviso={aviso} />}>
            <Route path="/envios" element={<InkEnvios />} />
            <Route path="/envios/historial" element={<InkHistorialEnvios />} />
            <Route path="/usuarios" element={cuenta.rol === 'admin' ? <InkUsuarios idActual={cuenta.id} /> : <Navigate to="/" replace />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path='/facturacion-ink-resumen-mensual' element={<InkResumenMensual />} />
            <Route index element={<InkCobrados />} />
            <Route path='/facturacion-ink-nocobrados' element={<InkNoCobrados />} />
            <Route path='/facturacion-ink-agrupacion-diaria' element={<InkFacturasPorDia />} />
            <Route path='/facturacion-ink-mermas' element={<InkMermas />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}
export default App;
