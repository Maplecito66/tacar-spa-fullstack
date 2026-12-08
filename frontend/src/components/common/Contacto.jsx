function Contacto() {
    return (
        <section id="contacto" className="steel-grid-dark py-5">

            <div className="container py-5">

                <div className="row align-items-center g-5">

                    <div className="col-lg-7">

                        <span className="hero-etiqueta">
                            Trabajemos juntos
                        </span>

                        <h2 className="titulo-seccion mt-3">
                            Tu próximo proyecto{' '}
                            <span className="text-tacar">
                                comienza aquí
                            </span>
                        </h2>

                        <p className="text-white-50 my-4">
                            Cuéntanos qué necesitas fabricar.
                            En TACAR te ayudamos a transformar
                            tu idea en un proyecto a medida.
                        </p>

                        <a href="#cotizador"
                           className="btn btn-tacar">
                            Solicitar cotización
                        </a>

                    </div>

                    <div className="col-lg-5">

                        <div className="contacto-card">

                            <h3 className="text-tacar mb-4">
                                TACAR SpA
                            </h3>

                            <strong>
                                Diseño y fabricación metálica
                            </strong>

                            <hr />

                            <h5>Zonas de cobertura</h5>

                            <ul className="text-white-50">
                                <li>Las Condes</li>
                                <li>La Florida</li>
                                <li>Puente Alto</li>
                                <li>Santiago Centro</li>
                            </ul>

                            <hr />

                            <p className="small text-white-50 mb-0">
                                Atención a particulares y empresas.
                                Proyectos personalizados.
                            </p>

                        </div>

                    </div>
                </div>

            </div>
        </section>
    )
}

export default Contacto