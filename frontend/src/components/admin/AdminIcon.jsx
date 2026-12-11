export default function AdminIcon({ nombre, size = 19 }) {

    const iconos = {
        excel: (

            <>

                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />

                <path d="M14 2v6h6" />

                <rect x="8" y="12" width="8" height="6" rx="1" />

                <path d="M8 15h8M12 12v6" />

            </>

        ),
        dashboard: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
        ),

        cotizaciones: (
            <>
                <rect x="5" y="4" width="14" height="17" rx="2" />
                <rect x="9" y="2" width="6" height="4" rx="1" />
                <path d="M8 10h8M8 14h8M8 18h5" />
            </>
        ),

        ordenes: (
            <>
                <path d="M4 7h16l1 14H3L4 7Z" />
                <path d="M8 9V6a4 4 0 0 1 8 0v3" />
            </>
        ),

        servicios: (
            <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18a2.1 2.1 0 0 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-3-3 3-3Z" />
        ),

        categorias: (
            <>
                <path d="m12 3 10 5-10 5L2 8l10-5Z" />
                <path d="m2 12 10 5 10-5M2 16l10 5 10-5" />
            </>
        ),

        usuarios: (
            <>
                <circle cx="9" cy="7" r="4" />
                <path d="M2 21v-3a7 7 0 0 1 14 0v3" />
                <path d="M17 3a4 4 0 0 1 0 8M18 14a5 5 0 0 1 4 5v2" />
            </>
        ),

        reportes: (
            <>
                <path d="M3 3v18h18" />
                <path d="M7 17v-5M12 17V8M17 17V4" />
            </>
        ),

        perfil: (
            <>
                <circle cx="12" cy="7" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </>
        ),

        tienda: (
            <>
                <path d="M3 9 5 3h14l2 6" />
                <path d="M3 9h18v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9Z" />
                <path d="M5 15v6h14v-6M10 21v-5h4v5" />
            </>
        ),

        salir: (
            <>
                <path d="M10 17l5-5-5-5M15 12H3" />
                <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
            </>
        ),

        dinero: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="12" cy="12" r="3" />
                <path d="M6 12h1M17 12h1" />
            </>
        ),

        entrega: (
            <>
                <rect x="2" y="5" width="12" height="12" rx="1" />
                <path d="M14 9h4l4 4v4h-8" />
                <circle cx="7" cy="19" r="2" />
                <circle cx="18" cy="19" r="2" />
            </>
        ),

        cerrar: (
            <path d="m6 6 12 12M18 6 6 18" />
        ),

        flecha: (
            <path d="M5 12h14m-6-6 6 6-6 6" />
        )
    };

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="admin-icon"
        >
            {iconos[nombre]}
        </svg>
    );

}