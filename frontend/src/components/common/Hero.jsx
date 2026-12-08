import porton from '../../assets/porton-tacar.jpg'
function Hero() {
    return (
        <section id="inicio" className="hero-tacar">

            <div className="container">
                <div className="row align-items-center g-5">

                    <div className="col-lg-7">

                        <span className="hero-etiqueta">
                            TACAR SpA · Metalurgia de precisión
                            y mobiliario a medida
                        </span>

                        <h1 className="hero-titulo mt-4">
                            Portones en{' '}
                            <span className="text-tacar">
                                Corte Láser
                            </span>
                            , Escaleras y Muebles Industriales
                        </h1>

                        <p className="hero-descripcion my-4">
                            Diseñamos, fabricamos e instalamos
                            estructuras metálicas arquitectónicas
                            y mobiliario en fierro y madera de
                            alta resistencia.
                            Atención personalizada a domicilio
                            y empresas en <strong>
                            Las Condes, La Florida, Puente Alto
                            y Santiago Centro.
                        </strong>
                        </p>

                        <div className="d-flex flex-wrap gap-3">

                            <a href="#cotizador"
                               className="btn btn-tacar">
                                Armar mi cotización
                            </a>

                            <a href="#galeria"
                               className="btn btn-outline-light px-4 py-3">
                                Ver portafolio de obras
                            </a>

                        </div>

                        <div className="row g-3 mt-4 pt-4 border-top border-secondary">

                            <div className="col-4">
                                <strong>Corte Láser CNC</strong>
                                <p className="small text-white-50">
                                    Diseños en acero
                                </p>
                            </div>

                            <div className="col-4">
                                <strong>Fabricación propia</strong>
                                <p className="small text-white-50">
                                    Estructuras y muebles
                                </p>
                            </div>

                            <div className="col-4">
                                <strong>Empresa SpA</strong>
                                <p className="small text-white-50">
                                    Facturación
                                </p>
                            </div>

                        </div>
                    </div>

                    <div className="col-lg-5">

                        <div className="hero-tarjeta">

                            <div
                                className="hero-foto"
                                style={{
                                    backgroundImage: `linear-gradient(to top, #000, transparent 90%), url("${porton}")`
                                }}
                            >

                                <div className="hero-foto-texto">
                                    <span className="hero-especialidad">
                                        Especialidad #1
                                    </span>

                                    <h3 className="mt-2">
                                        Portones con paneles en
                                        corte láser y escaleras
                                    </h3>

                                    <p className="small mb-0">
                                        Fabricación a medida e
                                        instalación en terreno
                                    </p>
                                </div>

                            </div>

                            <small className="text-white-50">
                                Imagen referencial
                            </small>

                            <div className="row g-2 mt-2">

                                <div className="col-6">
                                    <div className="hero-mini-tarjeta">
                                        <strong>Portones y escaleras</strong>
                                        <p>Seguridad y diseño</p>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="hero-mini-tarjeta">
                                        <strong>Muebles industriales</strong>
                                        <p>Fierro y madera</p>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>

                </div>
            </div>

        </section>
    )
}

export default Hero