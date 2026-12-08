import { useState } from 'react'

const imagenes = Object.values(
    import.meta.glob('../../assets/trabajos/*.{jpg,jpeg,png,webp}', {
        eager: true,
        import: 'default'
    })
)

function Galeria() {

    const [seleccionada, setSeleccionada] = useState(null)

    return (
        <section id="galeria" className="galeria-tacar py-5">

            <div className="container py-4">

                <div className="text-center mb-5">

                    <span className="hero-etiqueta">
                        Nuestro portafolio
                    </span>

                    <h2 className="titulo-seccion mt-3">
                        Trabajos realizados por{' '}
                        <span className="text-tacar">TACAR</span>
                    </h2>

                    <p className="text-white-50">
                        Conoce nuestros proyectos de diseño
                        y fabricación metálica.
                    </p>

                </div>

                <div className="row g-4">

                    {imagenes.map((imagen, i) => (
                        <div
                            className="col-12 col-md-6 col-lg-4"
                            key={imagen}
                        >
                            <button
                                type="button"
                                className="galeria-card"
                                onClick={() => setSeleccionada(imagen)}
                            >
                                <img
                                    src={imagen}
                                    alt={`Trabajo TACAR ${i + 1}`}
                                    loading="lazy"
                                />

                                <div className="galeria-overlay">
                                    Ver fotografía
                                </div>
                            </button>
                        </div>
                    ))}

                </div>

                {seleccionada && (
                    <div
                        className="galeria-modal"
                        onClick={() => setSeleccionada(null)}
                    >
                        <button
                            type="button"
                            className="galeria-cerrar"
                            aria-label="Cerrar fotografía"
                            onClick={() => setSeleccionada(null)}
                        >
                            ×
                        </button>

                        <img
                            src={seleccionada}
                            alt="Trabajo ampliado de TACAR"
                            onClick={e => e.stopPropagation()}
                        />
                    </div>
                )}

                <div className="text-center mt-5">
                    <a href="#cotizador" className="btn btn-tacar">
                        Cotiza tu propio proyecto
                    </a>
                </div>

            </div>

        </section>
    )
}

export default Galeria