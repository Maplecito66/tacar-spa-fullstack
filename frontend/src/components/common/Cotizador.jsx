import { useState } from 'react'
import { enviarCotizacion } from '../../services/cotizaciones'

const datosIniciales = {
    anchoMetros: '',
    altoMetros: '',
    detalleCliente: '',
    nombreContacto: '',
    telefonoContacto: '',
    emailContacto: '',
    comuna: '',
    direccionObra: ''
}

const proyectos = [
    'Portones corredera en corte láser',
    'Portones batientes y puertas peatonales',
    'Escaleras metálicas rectas o en L',
    'Escaleras caracol y barandas',
    'Muebles industriales',
    'Estructuras y proyectos especiales',
    'Otro proyecto'
]

function Cotizador({
                       tipoProyecto,
                       setTipoProyecto,
                       paso,
                       setPaso,
                       confirmacion,
                       setConfirmacion,
                       referenciaLaser,
                       setReferenciaLaser
                   }) {

    const [datos, setDatos] = useState(datosIniciales)
    const [archivos, setArchivos] = useState([])
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    function cambiarDato(e) {
        setDatos(anterior => ({
            ...anterior,
            [e.target.name]: e.target.value
        }))
    }

    function seleccionarArchivos(e) {

        const seleccionados = Array.from(e.target.files)

        if (seleccionados.length > 5) {
            setArchivos([])
            e.target.value = ''
            setError('Puedes adjuntar hasta cinco imágenes. Selecciona otras o continúa sin fotos.')
            return
        }

        const invalido = seleccionados.some(archivo =>
            archivo.size > 5 * 1024 * 1024 ||
            !['image/jpeg', 'image/png'].includes(archivo.type)
        )

        if (invalido) {
            setArchivos([])
            e.target.value = ''
            setError('Solo imágenes JPG o PNG de hasta 5 MB. Selecciona otras o continúa sin fotos.')
            return
        }

        setArchivos(seleccionados)
        setError('')
    }

    async function continuar(e) {

        e.preventDefault()
        setError('')

        if (paso === 2 && !datos.detalleCliente.trim()) {
            setError('Describe tu proyecto antes de continuar.')
            return
        }

        if (paso < 3) {
            setPaso(paso + 1)
            return
        }

        setEnviando(true)

        try {

            const solicitud = {
                ...datos,
                tipoProyecto,
                detalleCliente: referenciaLaser
                    ? `${datos.detalleCliente.trim()}\n\nReferencia de corte láser: ${referenciaLaser.patron}. Color: ${referenciaLaser.color}.`
                    : datos.detalleCliente.trim(),
                anchoMetros: datos.anchoMetros
                    ? Number(datos.anchoMetros) : null,
                altoMetros: datos.altoMetros
                    ? Number(datos.altoMetros) : null
            }

            const respuesta = await enviarCotizacion(
                solicitud,
                archivos
            )

            setConfirmacion(respuesta)
            setReferenciaLaser(null)
            setDatos(datosIniciales)
            setArchivos([])

        } catch (err) {

            const status = err.response?.status

            if (status === 413) {
                setError('Los archivos superan el tamaño permitido.')
            } else if (status === 400) {
                setError('Revisa los datos y las imágenes adjuntas.')
            } else {
                setError('No se pudo enviar la solicitud. Intenta nuevamente.')
            }

        } finally {
            setEnviando(false)
        }
    }

    function nuevaCotizacion() {
        setTipoProyecto('')
        setReferenciaLaser(null)
        setDatos(datosIniciales)
        setArchivos([])
        setConfirmacion(null)
        setError('')
        setPaso(1)
    }

    return (
        <section id="cotizador"
                 className="steel-grid-dark py-5">

            <div className="container py-4">

                <div className="text-center mb-5">

                    <span className="hero-etiqueta">
                        Cotizador rápido
                    </span>

                    <h2 className="titulo-seccion mt-3">
                        Hagamos realidad{' '}
                        <span className="text-tacar">
                            tu proyecto
                        </span>
                    </h2>

                    <p className="text-white-50">
                        Cuéntanos tu idea y solicita un presupuesto.
                    </p>

                </div>

                <div className="cotizador-card mx-auto">

                    {confirmacion ? (

                        <div className="text-center py-4">

                            <h2 className="text-tacar">
                                ¡Solicitud recibida!
                            </h2>

                            <p>
                                Tu número de solicitud es
                                #{confirmacion.id}.
                            </p>

                            <p className="text-white-50">
                                TACAR revisará tu proyecto y
                                se pondrá en contacto contigo.
                            </p>

                            <button className="btn btn-tacar"
                                    onClick={nuevaCotizacion}>
                                Nueva cotización
                            </button>

                        </div>

                    ) : (

                        <form onSubmit={continuar}>

                            <div className="cotizador-pasos">

                                {['Proyecto', 'Detalles', 'Contacto']
                                    .map((nombre, i) => (

                                        <div key={nombre}
                                             className={
                                                 paso >= i + 1
                                                     ? 'paso activo'
                                                     : 'paso'
                                             }>

                                            <span>{i + 1}</span>
                                            <small>{nombre}</small>

                                        </div>
                                    ))}

                            </div>

                            {paso === 1 && (

                                <div>

                                    <h3>¿Qué necesitas fabricar?</h3>

                                    <label htmlFor="tipoProyecto"
                                           className="form-label mt-3">
                                        Tipo de proyecto
                                    </label>

                                    <select
                                        id="tipoProyecto"
                                        name="tipoProyecto"
                                        className="form-select"
                                        value={tipoProyecto}
                                        onChange={e => {
                                            setTipoProyecto(e.target.value)
                                            if (e.target.value !== tipoProyecto) {
                                                setReferenciaLaser(null)
                                            }
                                        }}
                                        required
                                    >

                                        <option value="">
                                            Selecciona un proyecto
                                        </option>

                                        {proyectos.map(p => (
                                            <option key={p} value={p}>
                                                {p}
                                            </option>
                                        ))}

                                    </select>

                                </div>

                            )}

                            {paso === 2 && (

                                <div>

                                    <h3>Cuéntanos sobre tu idea</h3>

                                    <p className="small text-white-50 mt-2">
                                        Proyecto seleccionado: <strong className="text-tacar">{tipoProyecto}</strong>
                                    </p>

                                    {referenciaLaser && (
                                        <div className="border border-secondary rounded p-3 mb-3">
                                            <strong className="text-tacar">Diseño seleccionado</strong>
                                            <p className="small mb-2">
                                                Patrón: {referenciaLaser.patron}<br />
                                                Color: {referenciaLaser.color}
                                            </p>
                                            <button type="button"
                                                    className="btn btn-outline-light btn-sm"
                                                    onClick={() => setReferenciaLaser(null)}>
                                                Quitar referencia
                                            </button>
                                        </div>
                                    )}

                                    <div className="row g-3 mt-2">

                                        <div className="col-6">

                                            <label htmlFor="anchoMetros"
                                                   className="form-label">
                                                Ancho (metros)
                                            </label>

                                            <input
                                                id="anchoMetros"
                                                type="number"
                                                name="anchoMetros"
                                                className="form-control"
                                                min="0.01"
                                                step="0.01"
                                                value={datos.anchoMetros}
                                                onChange={cambiarDato}
                                            />

                                        </div>

                                        <div className="col-6">

                                            <label htmlFor="altoMetros"
                                                   className="form-label">
                                                Alto (metros)
                                            </label>

                                            <input
                                                id="altoMetros"
                                                type="number"
                                                name="altoMetros"
                                                className="form-control"
                                                min="0.01"
                                                step="0.01"
                                                value={datos.altoMetros}
                                                onChange={cambiarDato}
                                            />

                                        </div>

                                    </div>

                                    <label htmlFor="detalleCliente"
                                           className="form-label mt-3">
                                        Describe tu proyecto
                                    </label>

                                    <textarea
                                        id="detalleCliente"
                                        name="detalleCliente"
                                        className="form-control"
                                        rows="4"
                                        value={datos.detalleCliente}
                                        onChange={cambiarDato}
                                        required
                                    />

                                    <label htmlFor="archivos"
                                           className="form-label mt-3">
                                        Fotografías de referencia
                                    </label>

                                    <input
                                        id="archivos"
                                        type="file"
                                        className="form-control"
                                        accept="image/jpeg,image/png"
                                        multiple
                                        onChange={seleccionarArchivos}
                                    />

                                    <small className="text-white-50">
                                        Opcional · Máximo 5 imágenes
                                        de 5 MB cada una.
                                    </small>

                                    {archivos.map((a, i) => (
                                        <div className="small mt-2"
                                             key={i}>
                                            {a.name}
                                        </div>
                                    ))}

                                    {archivos.length > 0 && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-light btn-sm mt-2"
                                            onClick={() => {
                                                setArchivos([])
                                                document.getElementById('archivos').value = ''
                                                setError('')
                                            }}>
                                            Quitar imágenes
                                        </button>
                                    )}

                                </div>

                            )}

                            {paso === 3 && (

                                <div>

                                    <h3>Completa tus datos</h3>

                                    {[
                                        ['nombreContacto', 'Nombre completo', 'text', true, 100],
                                        ['telefonoContacto', 'Teléfono', 'tel', true, 20],
                                        ['emailContacto', 'Correo electrónico', 'email', false, 150],
                                        ['comuna', 'Comuna', 'text', true, 100],
                                        ['direccionObra', 'Dirección de la obra', 'text', false, 200]
                                    ].map(([name, label, type, obligatorio, maximo]) => (

                                        <div className="mt-3" key={name}>

                                            <label htmlFor={name}
                                                   className="form-label">
                                                {label}
                                            </label>

                                            <input
                                                id={name}
                                                name={name}
                                                type={type}
                                                className="form-control"
                                                value={datos[name]}
                                                onChange={cambiarDato}
                                                required={obligatorio}
                                                maxLength={maximo}
                                            />

                                        </div>

                                    ))}

                                </div>

                            )}

                            {error && (
                                <div className="alert alert-danger mt-3"
                                     role="alert">
                                    {error}
                                </div>
                            )}

                            <div className="d-flex justify-content-between mt-4 gap-3">

                                {paso > 1 && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-light"
                                        disabled={enviando}
                                        onClick={() => {
                                            setPaso(paso - 1)
                                            setError('')
                                        }}>
                                        Volver
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    className="btn btn-tacar ms-auto"
                                    disabled={enviando}
                                >
                                    {enviando
                                        ? 'Enviando...'
                                        : paso === 3
                                            ? 'Solicitar cotización'
                                            : 'Continuar'}
                                </button>

                            </div>

                        </form>

                    )}

                </div>

            </div>

        </section>
    )
}

export default Cotizador
