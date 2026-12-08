import { useState } from 'react'
import Navbar from './components/common/Navbar'
import Hero from './components/common/Hero'
import Servicios from './components/common/Servicios'
import SimuladorLaser from './components/common/SimuladorLaser'
import Cotizador from './components/common/Cotizador'
import Galeria from './components/common/Galeria'
import PreguntasFrecuentes from './components/common/PreguntasFrecuentes'
import Contacto from './components/common/Contacto'
import Footer from './components/common/Footer'
import './App.css'

function App() {

    const [tipoProyecto, setTipoProyecto] = useState('')
    const [paso, setPaso] = useState(1)
    const [confirmacion, setConfirmacion] = useState(null)
    const [referenciaLaser, setReferenciaLaser] = useState(null)

    function seleccionarProyecto(proyecto) {
        setTipoProyecto(proyecto)
        setReferenciaLaser(null)
        setConfirmacion(null)
        setPaso(2)
    }

    function cotizarDiseno(diseno) {
        seleccionarProyecto('Portones corredera en corte láser')
        setReferenciaLaser(diseno)
    }

    return (
        <>
            <Navbar />

            <main>

                <Hero />

                <Servicios
                    onCotizar={seleccionarProyecto}
                />

                <SimuladorLaser
                    onCotizar={cotizarDiseno}
                />

                <Cotizador
                    tipoProyecto={tipoProyecto}
                    setTipoProyecto={setTipoProyecto}
                    paso={paso}
                    setPaso={setPaso}
                    confirmacion={confirmacion}
                    setConfirmacion={setConfirmacion}
                    referenciaLaser={referenciaLaser}
                    setReferenciaLaser={setReferenciaLaser}
                />

                <Galeria />

                <PreguntasFrecuentes />

                <Contacto />

            </main>

            <Footer />
        </>
    )
}

export default App