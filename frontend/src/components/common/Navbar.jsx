import logo from '../../assets/tacar-logo.jpg'

const enlaces = [
    ['Inicio', '#inicio'],
    ['Metalurgia & Muebles', '#servicios'],
    ['Corte Láser', '#simulador'],
    ['Cotizador Rápido', '#cotizador'],
    ['Trabajos Realizados', '#galeria'],
    ['Contacto', '#contacto']
]

function Navbar() {
    return (
        <header className="tacar-header sticky-top">

            <div className="barra-cobertura text-center py-2">
                Cobertura: Las Condes · La Florida ·
                Puente Alto · Santiago Centro
            </div>

            <nav className="navbar navbar-dark navbar-expand-lg">
                <div className="container">

                    <a className="logo-tacar" href="#inicio">
                        <img src={logo} alt="TACAR SpA" />
                    </a>

                    <div className="d-none d-lg-flex gap-3 align-items-center">
                        {enlaces.map(([nombre, ruta]) => (
                            <a key={ruta} href={ruta}
                               className="nav-tacar">
                                {nombre}
                            </a>
                        ))}
                    </div>

                    <div className="d-flex align-items-center gap-2">

                        <a href="#cotizador" className="btn btn-tacar">
                            Cotizar ahora
                        </a>

                        <button
                            className="navbar-toggler d-lg-none"
                            type="button"
                            data-bs-toggle="offcanvas"
                            data-bs-target="#menuMovil"
                            aria-label="Abrir menú"
                            aria-controls="menuMovil">
                            <span className="navbar-toggler-icon" />
                        </button>

                    </div>

                </div>
            </nav>

            <div
                className="offcanvas offcanvas-end text-bg-dark"
                tabIndex="-1"
                id="menuMovil"
                aria-labelledby="tituloMenu">

                <div className="offcanvas-header">
                    <h5 id="tituloMenu">TACAR SpA</h5>

                    <button
                        className="btn-close btn-close-white"
                        data-bs-dismiss="offcanvas"
                        aria-label="Cerrar menú" />
                </div>

                <div className="offcanvas-body">
                    {enlaces.map(([nombre, ruta]) => (
                        <button
                            key={ruta}
                            className="btn text-white text-start w-100 py-3"
                            data-bs-dismiss="offcanvas"
                            onClick={() =>
                                document.querySelector(ruta)
                                    ?.scrollIntoView()
                            }>
                            {nombre}
                        </button>
                    ))}
                </div>

            </div>

        </header>
    )
}

export default Navbar