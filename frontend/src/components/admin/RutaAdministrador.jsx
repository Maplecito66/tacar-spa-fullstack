import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function RutaAdministrador({ children }) {

    const { usuario, token } = useAuth();

    // Verificar si existe una sesión
    if (!usuario || !token) {
        return <Navigate to="/login" replace />;
    }

    // Verificar si el usuario es administrador
    if (usuario.esadmin !== true) {
        return <Navigate to="/" replace />;
    }

    // Permitir el acceso al panel
    return children;
}