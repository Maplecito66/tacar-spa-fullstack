import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { apiFetch } from '../service/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider');
  return context;
};

export const CartProvider = ({ children }) => {
  const { usuario } = useAuth();
  const [itemsCarrito, setItemsCarrito] = useState([]);
  const [cargandoCarrito, setCargandoCarrito] = useState(false);

  const obtenerIdUsuario = useCallback((u) => {
    return u?.id || u?.id_usuario || u?.usuario_id || null;
  }, []);

  const cargarCarrito = useCallback(async () => {
    const userId = obtenerIdUsuario(usuario);
    if (!userId) {
      setItemsCarrito([]);
      setCargandoCarrito(false);
      return;
    }

    setCargandoCarrito(true);
    try {
      const res = await apiFetch(`/carrito?usuario_id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const itemsFormateados = data.map((item) => {
            const servicioObj = item.servicio || item.producto || {};
            return {
              id: item.id,
              servicioId: servicioObj.id,
              servicio_id: servicioObj.id,
              nombre: servicioObj.nombre,
              descripcion: servicioObj.descripcion,
              precioBase: Number(servicioObj.precioBase || servicioObj.precio || 0),
              precio: Number(servicioObj.precioBase || servicioObj.precio || 0),
              imagen: servicioObj.imagen || servicioObj.imagenUrl || '/Porton_corte_laser.jpg',
              cantidad: Number(item.cantidad || 1),
            };
          });
          setItemsCarrito(itemsFormateados);
        }
      }
    } catch (err) {
      console.error('Error cargando carrito desde Spring Boot:', err);
      setItemsCarrito([]);
    } finally {
      setCargandoCarrito(false);
    }
  }, [usuario, obtenerIdUsuario]);

  useEffect(() => {
    cargarCarrito();
  }, [cargarCarrito]);

  const agregarAlCarrito = async (servicio, cantidadAgregar = 1) => {
    const userId = obtenerIdUsuario(usuario);
    if (!userId) return { exito: false, requiereLogin: true };

    try {
      const res = await apiFetch('/carrito', {
        method: 'POST',
        body: JSON.stringify({
          usuario_id: Number(userId),
          servicio_herreria_id: Number(servicio.id),
          servicio_id: Number(servicio.id),
          cantidad: Number(cantidadAgregar) || 1,
        }),
      });

      if (res.ok) {
        await cargarCarrito();
        return { exito: true };
      }
    } catch (err) {
      console.error('Error al guardar en carrito:', err);
    }
    return { exito: false };
  };

  const actualizarCantidad = async (itemId, nuevaCantidad) => {
    const userId = obtenerIdUsuario(usuario);
    if (!userId) return;

    if (nuevaCantidad <= 0) {
      await eliminarDelCarrito(itemId);
      return;
    }

    setItemsCarrito((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, cantidad: nuevaCantidad } : item))
    );

    try {
      await apiFetch(`/carrito/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ usuario_id: Number(userId), cantidad: Number(nuevaCantidad) }),
      });
      await cargarCarrito();
    } catch (err) {
      console.error('Error actualizando cantidad:', err);
    }
  };

  const eliminarDelCarrito = async (itemId) => {
    const userId = obtenerIdUsuario(usuario);
    if (!userId) return;

    setItemsCarrito((prev) => prev.filter((item) => item.id !== itemId));

    try {
      await apiFetch(`/carrito/${itemId}?usuario_id=${userId}`, { method: 'DELETE' });
      await cargarCarrito();
    } catch (err) {
      console.error('Error eliminando del carrito:', err);
    }
  };

  const limpiarCarrito = async () => {
    const userId = obtenerIdUsuario(usuario);
    setItemsCarrito([]);
    if (userId) {
      try {
        await apiFetch(`/carrito/vaciar?usuario_id=${userId}`, { method: 'DELETE' });
      } catch (err) {
        console.error('Error vaciando carrito:', err);
      }
    }
  };

  const obtenerTotalItems = () => {
    if (!usuario) return 0;
    return itemsCarrito.reduce((total, item) => total + (Number(item.cantidad) || 1), 0);
  };

  const obtenerSubtotal = () => {
    return itemsCarrito.reduce(
      (total, item) => total + Number(item.precio || 0) * (Number(item.cantidad) || 1),
      0
    );
  };

  return (
    <CartContext.Provider
      value={{
        itemsCarrito,
        carrito: itemsCarrito,
        cargandoCarrito,
        agregarAlCarrito,
        eliminarDelCarrito,
        actualizarCantidad,
        limpiarCarrito,
        vaciarCarrito: limpiarCarrito,
        obtenerTotalItems,
        obtenerSubtotal,
        obtenerPrecioTotal: obtenerSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};