import logo from '../../assets/tacar-logo.jpg'

function Footer() {
    return (
        <footer className="footer-tacar pt-5">

            <div className="container">

                <div className="row g-4 pb-4">

                    <div className="col-lg-5">

                        <img
                            src={logo}
                            alt="TACAR SpA"
                            className="footer-logo mb-3"
                        />

                        <p className="text-white-50">
                            Diseño y fabricación de estructuras
                            metálicas, portones, escaleras
                            y muebles industriales a medida.
                        </p>

                    </div>

                    <div className="col-6 col-lg-3">

                        <h5>Explorar</h5>

                        <div className="footer-enlaces">
                            <a href="#inicio">Inicio</a>
                            <a href="#servicios">Servicios</a>
                            <a href="#simulador">Corte láser</a>
                            <a href="#galeria">Portafolio</a>
                        </div>

                    </div>

                    <div className="col-6 col-lg-4">

                        <h5>Información</h5>

                        <div className="footer-enlaces">
                            <a href="#preguntas">
                                Preguntas frecuentes
                            </a>
                            <a href="#contacto">Contacto</a>
                            <a href="#cotizador">
                                Solicitar cotización
                            </a>
                        </div>

                    </div>

                </div>

                <div className="footer-inferior py-3">

                    <small>
                        © {new Date().getFullYear()} TACAR SpA.
                        Todos los derechos reservados.
                    </small>

                    <small>
                        Diseño y fabricación a medida.
                    </small>

                </div>

            </div>
        </footer>
    )
}

export default Footer