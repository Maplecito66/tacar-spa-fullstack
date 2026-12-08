import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL
    || 'http://localhost:8080/api'

export async function enviarCotizacion(datos, archivos) {

    const formulario = new FormData()

    formulario.append(
        'solicitud',
        new Blob(
            [JSON.stringify(datos)],
            { type: 'application/json' }
        )
    )

    archivos.forEach(archivo => {
        formulario.append('archivos', archivo)
    })

    const respuesta = await axios.post(
        `${API_URL}/cotizaciones/publica/adjuntos`,
        formulario
    )

    return respuesta.data
}