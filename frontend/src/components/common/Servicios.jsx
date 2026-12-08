const servicios = [
    {
        nombre: 'Portones corredera en corte láser',
        descripcion: 'Portones metálicos personalizados para accesos vehiculares.'
    },
    {
        nombre: 'Portones batientes y puertas peatonales',
        descripcion: 'Soluciones de acceso y cierres para viviendas y empresas.'
    },
    {
        nombre: 'Escaleras metálicas rectas o en L',
        descripcion: 'Escaleras fabricadas según las dimensiones de cada espacio.'
    },
    {
        nombre: 'Escaleras caracol y barandas',
        descripcion: 'Diseños metálicos adaptados a diferentes espacios.'
    },
    {
        nombre: 'Muebles industriales',
        descripcion: 'Mesas, escritorios y estanterías en fierro y madera.'
    },
    {
        nombre: 'Estructuras y proyectos especiales',
        descripcion: 'Cobertizos, terrazas y fabricación metálica a medida.'
    }
]

function Servicios({ onCotizar }) {    return (
        <section id="servicios"
                 className="servicios-tacar py-5">

            <div className="container py-4">

                <div className="text-center mb-5">

                    <span className="hero-etiqueta">
                        Diseño y fabricación a medida
                    </span>

                    <h2 className="titulo-seccion mt-3">
                        Nuestras líneas de{' '}
                        <span className="text-tacar">
                            trabajo
                        </span>
                    </h2>

                    <p className="text-white-50">
                        Selecciona el proyecto que necesitas fabricar.
                    </p>

                </div>

                <div className="row g-4">

                    {servicios.map((servicio, index) => (
                        <div className="col-12 col-md-6 col-lg-4"
                             key={servicio.nombre}>

                            <article className="servicio-card">

                                <span className="servicio-numero">
                                    {String(index + 1).padStart(2, '0')}
                                </span>

                                <h3>{servicio.nombre}</h3>

                                <p>{servicio.descripcion}</p>

                                <a
                                    href="#cotizador"
                                    className="btn btn-tacar w-100 mt-auto"
                                    onClick={() => onCotizar(servicio.nombre)}
                                >
                                    Cotizar proyecto
                                </a>

                            </article>

                        </div>
                    ))}

                </div>

            </div>

        </section>
    )
}

export default Servicios