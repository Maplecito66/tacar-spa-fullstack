const preguntas = [
    {
        pregunta: '¿Realizan trabajos a medida?',
        respuesta: 'Sí. Diseñamos y fabricamos proyectos según las necesidades y dimensiones de cada cliente.'
    },
    {
        pregunta: '¿Cómo puedo solicitar una cotización?',
        respuesta: 'Completa nuestro cotizador con una descripción de tu proyecto, medidas aproximadas y fotografías de referencia si tienes.'
    },
    {
        pregunta: '¿Necesito tener planos de mi proyecto?',
        respuesta: 'No. Puedes enviarnos tu idea. Nuestro equipo se encargará del diseño técnico y del cálculo de materiales.'
    },
    {
        pregunta: '¿En qué comunas trabajan?',
        respuesta: 'Nuestra cobertura principal incluye Las Condes, La Florida, Puente Alto y Santiago Centro. Consulta por otras comunas.'
    },
    {
        pregunta: '¿Emiten factura?',
        respuesta: 'Sí, TACAR SpA es una empresa formal que emite facturas.'
    },
    {
        pregunta: '¿Cuánto demora la fabricación?',
        respuesta: 'El plazo depende de las dimensiones, materiales y complejidad del proyecto. Se informará durante la cotización.'
    }
]

function PreguntasFrecuentes() {
    return (
        <section id="preguntas" className="faq-tacar py-5">

            <div className="container py-4">

                <div className="text-center mb-5">
                    <span className="hero-etiqueta">
                        Resolvemos tus dudas
                    </span>

                    <h2 className="titulo-seccion mt-3">
                        Preguntas <span className="text-tacar">
                            frecuentes
                        </span>
                    </h2>
                </div>

                <div className="accordion faq-lista mx-auto"
                     id="preguntasTacar">

                    {preguntas.map((item, i) => (
                        <div className="accordion-item" key={i}>

                            <h3 className="accordion-header">
                                <button
                                    className="accordion-button collapsed"
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target={`#pregunta-${i}`}
                                    aria-expanded="false"
                                    aria-controls={`pregunta-${i}`}
                                >
                                    {item.pregunta}
                                </button>
                            </h3>

                            <div
                                id={`pregunta-${i}`}
                                className="accordion-collapse collapse"
                                data-bs-parent="#preguntasTacar"
                            >
                                <div className="accordion-body">
                                    {item.respuesta}
                                </div>
                            </div>

                        </div>
                    ))}

                </div>
            </div>
        </section>
    )
}

export default PreguntasFrecuentes