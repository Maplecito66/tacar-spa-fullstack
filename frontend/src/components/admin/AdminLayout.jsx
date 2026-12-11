import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminSidebar from './AdminSidebar';
import '../../styles/admin/admin.css';

export default function AdminLayout() {

    const [menuAbierto, setMenuAbierto] = useState(false);
    const { usuario } = useAuth();

    const toggleMenu = () => {
        setMenuAbierto(anterior => !anterior);
    };

    useEffect(() => {

        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setMenuAbierto(false);
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };

    }, []);

    return (
        <div className="admin-layout">

            <AdminSidebar
                menuAbierto={menuAbierto}
                toggleMenu={toggleMenu}
            />

            <main className="admin-main">

                <header className="admin-header">

                    <div className="d-flex align-items-center gap-3">

                        <button
                            className="btn btn-outline-dark d-md-none"
                            onClick={toggleMenu}
                        >
                            ☰
                        </button>

                        <div>
                            <strong>Administración TACAR</strong>

                            <div className="small text-muted">
                                Gestión empresarial
                            </div>
                        </div>

                    </div>

                    <div className="text-end">

                        <strong>
                            {usuario?.nombre || 'Administrador'}
                        </strong>

                        <div className="small text-muted">
                            Administrador
                        </div>

                    </div>

                </header>

                <div className="admin-contenido">

                    <Outlet />

                </div>

            </main>

        </div>
    );
}