import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminIcon from './AdminIcon';

const enlaces = [
    {
        ruta: '/admin',
        nombre: 'Resumen general',
        icono: 'dashboard'
    },
    {
        ruta: '/admin/cotizaciones',
        nombre: 'Cotizaciones',
        icono: 'cotizaciones'
    },
    {
        ruta: '/admin/ordenes',
        nombre: 'Órdenes',
        icono: 'ordenes'
    },
    {
        ruta: '/admin/servicios',
        nombre: 'Servicios',
        icono: 'servicios'
    },
    {
        ruta: '/admin/categorias',
        nombre: 'Categorías',
        icono: 'categorias'
    },
    {
        ruta: '/admin/usuarios',
        nombre: 'Usuarios',
        icono: 'usuarios'
    },
    {
        ruta: '/admin/reportes',
        nombre: 'Reportes',
        icono: 'reportes'
    }
];

export default function AdminSidebar({ menuAbierto, toggleMenu }) {

    const { cerrarSesion } = useAuth();
    const navigate = useNavigate();

    function cerrarMenu() {
        if (menuAbierto) {
            toggleMenu();
        }
    }

    function handleLogout() {
        cerrarSesion();
        navigate('/login');
    }

    return (
        <>

            {menuAbierto && (
                <div
                    className="admin-overlay"
                    onClick={toggleMenu}
                />
            )}

            <aside
                className={`admin-sidebar ${menuAbierto ? 'abierto' : ''}`}
            >

                <div className="d-flex justify-content-end d-md-none">

                    <button
                        className="btn text-white"
                        onClick={toggleMenu}
                        aria-label="Cerrar menú"
                    >
                        <AdminIcon nombre="cerrar" />
                    </button>

                </div>

                <div className="admin-marca">

                    <img
                        src="/logo-tacar.svg.svg"
                        alt="TACAR SpA"
                    />

                    <small>Panel administrativo</small>

                </div>

                <div className="admin-menu-titulo">
                    ADMINISTRACIÓN
                </div>

                <nav className="nav flex-column gap-2">

                    {enlaces.map(enlace => (

                        <NavLink
                            key={enlace.ruta}
                            to={enlace.ruta}
                            end={enlace.ruta === '/admin'}
                            className="admin-link"
                            onClick={cerrarMenu}
                        >

                            <AdminIcon nombre={enlace.icono} />

                            <span>{enlace.nombre}</span>

                        </NavLink>

                    ))}

                </nav>

                <div className="admin-sidebar-inferior">

                    <div className="admin-menu-titulo">
                        MI CUENTA
                    </div>

                    <NavLink
                        to="/admin/perfil"
                        className="admin-link"
                        onClick={cerrarMenu}
                    >
                        <AdminIcon nombre="perfil" />
                        <span>Mi perfil</span>
                    </NavLink>

                    <Link
                        to="/"
                        className="admin-link"
                    >
                        <AdminIcon nombre="tienda" />
                        <span>Ver sitio web</span>
                    </Link>

                    <button
                        className="admin-link admin-logout"
                        onClick={handleLogout}
                    >
                        <AdminIcon nombre="salir" />
                        <span>Cerrar sesión</span>
                    </button>

                </div>

            </aside>

        </>
    );
}