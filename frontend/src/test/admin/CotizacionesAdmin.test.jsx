import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import CotizacionesAdmin from '../../pages/admin/CotizacionesAdmin';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

beforeEach(() => {
    apiFetch.mockResolvedValue({
        ok: true,
        json: async () => [
            {
                id: 1,
                nombreContacto: 'Carlos Pérez',
                tipoProyecto: 'Portón',
                comuna: 'El Bosque',
                estado: 'COTIZADA',
                montoCotizado: 25000
            },
            {
                id: 2,
                nombreContacto: 'Daniela Soto',
                tipoProyecto: 'Reja',
                estado: 'PENDIENTE_REVISION'
            }
        ]
    });
});

test('muestra las cotizaciones registradas', async () => {
    render(<CotizacionesAdmin />);

    expect(await screen.findByText('Carlos Pérez'))
        .toBeInTheDocument();

    expect(screen.getByText('Daniela Soto')).toBeInTheDocument();
});

test('permite buscar una cotización por cliente', async () => {
    render(<CotizacionesAdmin />);

    await screen.findByText('Carlos Pérez');

    fireEvent.change(
        screen.getByPlaceholderText('Buscar cliente, proyecto o comuna...'),
        { target: { value: 'Carlos' } }
    );

    expect(screen.getByText('Carlos Pérez')).toBeInTheDocument();
    expect(screen.queryByText('Daniela Soto')).not.toBeInTheDocument();
});