import { jsPDF } from 'jspdf';

const formatearCLP = (valor) =>
  Number(valor || 0).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });

export function generarBoletaPdf(detalleTx, usuario) {
  if (!detalleTx) return;

  const doc = new jsPDF();
  const buyOrder = detalleTx.buyOrder || detalleTx.buy_order || 'Confirmada';
  const montoTexto = `${formatearCLP(detalleTx.monto || detalleTx.amount)} CLP`;
  const authCode = detalleTx.codigoAutorizacion || 'N/A';
  const tarjeta = detalleTx.ultimosDigitosTarjeta
    ? `**** **** **** ${detalleTx.ultimosDigitosTarjeta}`
    : 'Webpay Plus';
  const nombreCliente = usuario?.nombre || 'Cliente TACAR SpA';
  const fechaEmision = new Date().toLocaleString('es-CL');

  // Encabezado oscuro estilo correo TACAR SpA
  doc.setFillColor(24, 24, 24);
  doc.rect(0, 0, 210, 38, 'F');
  doc.setFillColor(232, 93, 4);
  doc.rect(0, 38, 210, 2.5, 'F');

  doc.setTextColor(232, 93, 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('TACAR SpA', 105, 19, { align: 'center' });

  doc.setTextColor(200, 200, 200);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('TALLER METALÚRGICO ESTRUCTURAL · COMPROBANTE DE PAGO', 105, 29, { align: 'center' });

  // Título y saludo
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('¡Pago Confirmado!', 20, 56);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Estimado/a ${nombreCliente},`, 20, 68);
  doc.setTextColor(80, 80, 80);
  doc.text(
    'Hemos recibido y validado exitosamente tu pago a través de Webpay Plus (Transbank).',
    20,
    76
  );

  // Caja de detalle de la transacción
  doc.setFillColor(248, 248, 248);
  doc.setDrawColor(230, 230, 230);
  doc.roundedRect(20, 86, 170, 68, 3, 3, 'FD');

  const filas = [
    ['Orden de Compra:', buyOrder],
    ['Fecha de Emisión:', fechaEmision],
    ['Código Autorización:', String(authCode)],
    ['Tarjeta:', tarjeta],
  ];

  let y = 98;
  filas.forEach(([label, valor]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(label, 28, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(valor, 182, y, { align: 'right' });

    doc.setDrawColor(235, 235, 235);
    doc.line(28, y + 3.5, 182, y + 3.5);
    y += 12;
  });

  // Total Pagado destacado
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.text('Total Pagado:', 28, y + 2);

  doc.setTextColor(232, 93, 4);
  doc.setFontSize(14);
  doc.text(montoTexto, 182, y + 2, { align: 'right' });

  // Nota de taller
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(110, 110, 110);
  doc.text(
    'Nuestro equipo de taller ya fue notificado para continuar con la fabricación/despacho de tu solicitud.',
    20,
    168,
    { maxWidth: 170 }
  );

  // Pie de página oscuro
  doc.setFillColor(24, 24, 24);
  doc.rect(0, 272, 210, 25, 'F');
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(9);
  doc.text('TACAR SpA · Estructuras Metálicas, Portones y Corte Láser CNC', 105, 282, {
    align: 'center'
  });
  doc.text('gestiondigital.tacar@gmail.com · Santiago, Chile', 105, 289, { align: 'center' });

  doc.save(`Boleta_TACAR_${buyOrder}.pdf`);
}