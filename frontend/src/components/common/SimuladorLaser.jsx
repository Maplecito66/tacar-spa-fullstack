import { useState } from 'react'

const patrones = [
    { id: 'geometrico', nombre: 'Geométrico arquitectónico' },
    { id: 'celosia', nombre: 'Celosía moderna' },
    { id: 'hexagonal', nombre: 'Trama hexagonal' },
    { id: 'horizontal', nombre: 'Líneas minimalistas' }
]

const colores = [
    { valor: '#252525', nombre: 'Negro industrial' },
    { valor: '#64748b', nombre: 'Gris acero' },
    { valor: '#744b32', nombre: 'Café bronce' },
    { valor: '#e5e5e5', nombre: 'Blanco' }
]

function SimuladorLaser({ onCotizar }) {

    const [patron, setPatron] = useState('geometrico')
    const [color, setColor] = useState('#252525')

    return (
        <section id="simulador" className="simulador-tacar py-5">

            <div className="container py-4">

                <div className="text-center mb-5">
                    <span className="hero-etiqueta">
                        Catálogo interactivo CNC
                    </span>

                    <h2 className="titulo-seccion mt-3">
                        Diseños en <span className="text-tacar">
                            corte láser
                        </span>
                    </h2>

                    <p className="text-white-50">
                        Explora diferentes diseños para tu proyecto.
                    </p>
                </div>

                <div className="row g-4 align-items-center">

                    <div className="col-lg-4">

                        <div className="simulador-controles">

                            <h3>Personaliza tu diseño</h3>

                            <label className="mt-3 mb-2">
                                Selecciona un patrón
                            </label>

                            {patrones.map(p => (
                                <button
                                    key={p.id}
                                    type="button"
                                    aria-pressed={patron === p.id}
                                    onClick={() => setPatron(p.id)}
                                    className={`patron-btn ${
                                        patron === p.id ? 'activo' : ''
                                    }`}
                                >
                                    {p.nombre}
                                </button>
                            ))}

                            <label className="mt-4 mb-2"
                                   htmlFor="colorPanel">
                                Color del panel
                            </label>

                            <select
                                id="colorPanel"
                                className="form-select"
                                value={color}
                                onChange={e => setColor(e.target.value)}
                            >
                                {colores.map(c => (
                                    <option key={c.valor} value={c.valor}>
                                        {c.nombre}
                                    </option>
                                ))}
                            </select>

                            <a href="#cotizador"
                               className="btn btn-tacar w-100 mt-4"
                               onClick={() => onCotizar({
                                   patron: patrones.find(p => p.id === patron).nombre,
                                   color: colores.find(c => c.valor === color).nombre
                               })}>
                                Cotizar este diseño
                            </a>

                        </div>
                    </div>

                    <div className="col-lg-8">

                        <div className="simulador-visor">

                            <svg viewBox="0 0 600 320"
                                 width="100%"
                                 role="img"
                                 aria-label="Vista referencial del panel">

                                <defs>

                                    <pattern id="geometrico"
                                             width="60" height="60"
                                             patternUnits="userSpaceOnUse">

                                        <path
                                            d="M30 5 L55 30 L30 55 L5 30 Z"
                                            fill="#b0b0b0"
                                        />
                                    </pattern>

                                    <pattern id="celosia"
                                             width="60" height="60"
                                             patternUnits="userSpaceOnUse">

                                        <rect x="8" y="8"
                                              width="44" height="44"
                                              rx="8"
                                              fill="#b0b0b0" />
                                    </pattern>

                                    <pattern id="hexagonal"
                                             width="60" height="52"
                                             patternUnits="userSpaceOnUse">

                                        <polygon
                                            points="30,3 52,15 52,37 30,49 8,37 8,15"
                                            fill="#b0b0b0"
                                        />
                                    </pattern>

                                    <pattern id="horizontal"
                                             width="600" height="30"
                                             patternUnits="userSpaceOnUse">

                                        <rect x="0" y="6"
                                              width="600" height="13"
                                              fill="#b0b0b0" />
                                    </pattern>

                                </defs>

                                <rect x="5" y="5"
                                      width="590" height="310"
                                      rx="6"
                                      fill={color} />

                                <rect x="20" y="20"
                                      width="560" height="280"
                                      fill={`url(#${patron})`} />

                                <rect x="292" y="10"
                                      width="16" height="300"
                                      fill={color} />

                            </svg>

                            <div className="text-center mt-3">
                                <h4>
                                    {patrones.find(p => p.id === patron).nombre}
                                </h4>

                                <small className="text-white-50">
                                    Visualización referencial.
                                    Diseño definitivo sujeto a cotización.
                                </small>
                            </div>

                        </div>
                    </div>

                </div>

            </div>
        </section>
    )
}

export default SimuladorLaser