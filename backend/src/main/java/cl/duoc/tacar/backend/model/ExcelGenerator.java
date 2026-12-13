package cl.duoc.tacar.backend.model;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import java.time.LocalDateTime;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.lang.reflect.Method;
import java.util.List;

public class ExcelGenerator {

    // Obtener los valores de los reportes
    private static String obtenerValor(Object obj, String... metodos) {
        if (obj == null) return "";

        for (String nombreMetodo : metodos) {
            try {
                Method m = obj.getClass().getMethod(nombreMetodo);
                Object val = m.invoke(obj);

                if (val != null) {
                    if (!(val instanceof String
                            || val instanceof Number
                            || val instanceof java.util.Date
                            || val instanceof java.time.temporal.Temporal)) {

                        String sub = obtenerValor(
                                val,
                                "getNombreEstado",
                                "getNombre",
                                "getEspecialidad"
                        );

                        if (!sub.isEmpty()) return sub;
                    }

                    return val.toString();
                }
            } catch (Exception ignored) {
            }
        }

        return "";
    }

    public static ByteArrayInputStream reportesToExcel(
            List<Reporte> registros,
            String filtroTipo) throws IOException {

        String[] COLUMNS = {
                "ID",
                "Fecha",
                "Tipo de Reporte",
                "Especialidad / Estado",
                "Descripción"
        };

        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Historial de Cambios");

            // Título del reporte
            Row titleRow = sheet.createRow(0);
            Cell titleCell = titleRow.createCell(0);

            titleCell.setCellValue(
                    "Reporte General de Registros - Filtro: " +
                            (filtroTipo != null ? filtroTipo : "Todos")
            );

            CellStyle titleStyle = workbook.createCellStyle();
            Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleStyle.setFont(titleFont);
            titleCell.setCellStyle(titleStyle);

            // Encabezados
            Row headerRow = sheet.createRow(2);

            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            for (int col = 0; col < COLUMNS.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(COLUMNS[col]);
                cell.setCellStyle(headerStyle);
            }

            // Datos del reporte
            int rowIndex = 3;

            for (Reporte reg : registros) {

                String id = obtenerValor(
                        reg, "getId", "getIdReporte"
                );

                String fecha = obtenerValor(
                        reg, "getFecha", "getFechaReporte"
                );

                String tipo = obtenerValor(
                        reg, "getTipoReporte", "getTipo"
                );

                if (tipo.isEmpty()) {
                    tipo = "Registro";
                }

                // Filtrar según el tipo seleccionado
                if (filtroTipo != null
                        && !filtroTipo.equalsIgnoreCase("Todos")
                        && !tipo.equalsIgnoreCase(filtroTipo)) {
                    continue;
                }

                String especialidad = obtenerValor(
                        reg,
                        "getEspecialidad",
                        "getEstadoReporte",
                        "getAccion"
                );

                if (especialidad.isEmpty()) {
                    especialidad = "Operación";
                }

                String descripcion = obtenerValor(
                        reg,
                        "getDescripcion",
                        "getDetalle",
                        "getMensaje"
                );

                Row row = sheet.createRow(rowIndex++);

                row.createCell(0).setCellValue("#" + id);
                row.createCell(1).setCellValue(fecha);
                row.createCell(2).setCellValue(tipo);
                row.createCell(3).setCellValue(especialidad);
                row.createCell(4).setCellValue(descripcion);
            }

            // Anchos fijos para evitar errores de fuentes en Railway
            int[] anchos = {10, 24, 24, 26, 85};

            for (int i = 0; i < anchos.length; i++) {
                sheet.setColumnWidth(i, anchos[i] * 256);
            }

            workbook.write(out);

            return new ByteArrayInputStream(out.toByteArray());
        }
    }
    public static ByteArrayInputStream reporteComercialToExcel(
            String titulo,
            String[] columnas,
            List<Object[]> registros,
            int columnaMonto) throws IOException {

        return reporteComercialToExcel(
                titulo, columnas, registros, columnaMonto, null);
    }

    public static ByteArrayInputStream reporteComercialToExcel(
            String titulo,
            String[] columnas,
            List<Object[]> registros,
            int columnaMonto,
            List<Object[]> detalles) throws IOException {

        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Reporte TACAR");

            // Estilo del título

            CellStyle estiloTitulo = workbook.createCellStyle();

            Font fuenteTitulo = workbook.createFont();
            fuenteTitulo.setBold(true);
            fuenteTitulo.setFontHeightInPoints((short) 18);

            estiloTitulo.setFont(fuenteTitulo);

            Row filaTitulo = sheet.createRow(0);
            Cell celdaTitulo = filaTitulo.createCell(0);

            celdaTitulo.setCellValue("TACAR SpA - " + titulo);
            celdaTitulo.setCellStyle(estiloTitulo);

            sheet.addMergedRegion(
                    new org.apache.poi.ss.util.CellRangeAddress(
                            0, 0, 0, columnas.length - 1
                    )
            );

            filaTitulo.setHeightInPoints(30);

            // Cantidad de registros

            Row filaResumen = sheet.createRow(1);

            filaResumen.createCell(0).setCellValue(
                    "Total de registros: " + registros.size()
            );

            // Estilo de los encabezados

            CellStyle estiloEncabezado = workbook.createCellStyle();

            estiloEncabezado.setFillForegroundColor(
                    IndexedColors.BLACK.getIndex()
            );

            estiloEncabezado.setFillPattern(
                    FillPatternType.SOLID_FOREGROUND
            );

            Font fuenteEncabezado = workbook.createFont();

            fuenteEncabezado.setBold(true);
            fuenteEncabezado.setColor(
                    IndexedColors.WHITE.getIndex()
            );

            estiloEncabezado.setFont(fuenteEncabezado);

            // Formato de moneda

            DataFormat formato = workbook.createDataFormat();

            CellStyle estiloMonto = workbook.createCellStyle();

            estiloMonto.setDataFormat(
                    formato.getFormat("\"$\"#,##0")
            );

            // Formato de fecha

            CellStyle estiloFecha = workbook.createCellStyle();

            estiloFecha.setDataFormat(
                    formato.getFormat("dd/mm/yyyy hh:mm")
            );

            // Estilo del total

            CellStyle estiloTotal = workbook.createCellStyle();

            Font fuenteTotal = workbook.createFont();

            fuenteTotal.setBold(true);

            estiloTotal.setFont(fuenteTotal);

            estiloTotal.setFillForegroundColor(
                    IndexedColors.LIGHT_ORANGE.getIndex()
            );

            estiloTotal.setFillPattern(
                    FillPatternType.SOLID_FOREGROUND
            );

            estiloTotal.setDataFormat(
                    formato.getFormat("\"$\"#,##0")
            );

            // Crear encabezados

            Row encabezado = sheet.createRow(3);

            for (int i = 0; i < columnas.length; i++) {

                Cell celda = encabezado.createCell(i);

                celda.setCellValue(columnas[i]);
                celda.setCellStyle(estiloEncabezado);

            }

            // Ajustar textos largos de las nuevas columnas de cotizaciones.
            CellStyle estiloTextoLargo = workbook.createCellStyle();
            estiloTextoLargo.setWrapText(true);
            estiloTextoLargo.setVerticalAlignment(VerticalAlignment.TOP);

            // Agregar los registros

            int numeroFila = 4;

            double total = 0;

            for (Object[] registro : registros) {

                Row fila = sheet.createRow(numeroFila++);

                for (int i = 0; i < registro.length; i++) {

                    Cell celda = fila.createCell(i);

                    Object valor = registro[i];

                    if (valor instanceof Number numero) {

                        celda.setCellValue(numero.doubleValue());

                        if (i == columnaMonto) {

                            celda.setCellStyle(estiloMonto);

                            total += numero.doubleValue();

                        }

                    } else if (valor instanceof LocalDateTime fecha) {

                        celda.setCellValue(fecha);
                        celda.setCellStyle(estiloFecha);

                    } else {

                        celda.setCellValue(
                                valor == null ? "" : valor.toString()
                        );

                        if ("Descripción del cliente".equals(columnas[i])
                                || "Respuesta administrativa".equals(columnas[i])) {
                            celda.setCellStyle(estiloTextoLargo);
                            if (valor != null) {
                                int lineas = 0;
                                for (String linea : valor.toString().split("\\R", -1)) {
                                    lineas += Math.max(1, (linea.length() + 69) / 70);
                                }
                                float alto = Math.min(400f, 15f * lineas + 4f);
                                fila.setHeightInPoints(Math.max(fila.getHeightInPoints(), alto));
                            }
                        }

                    }

                }

            }

            // Fila con el monto total

            Row filaTotal = sheet.createRow(numeroFila + 1);

            Cell etiquetaTotal = filaTotal.createCell(0);

            etiquetaTotal.setCellValue("TOTAL");
            etiquetaTotal.setCellStyle(estiloTotal);

            Cell montoTotal = filaTotal.createCell(columnaMonto);

            montoTotal.setCellValue(total);
            montoTotal.setCellStyle(estiloTotal);

            // Anchos fijos para evitar problemas en Railway

            for (int i = 0; i < columnas.length; i++) {

                int ancho = switch (columnas[i]) {

                    case "ID" -> 10;
                    case "Cliente" -> 32;
                    case "Proyecto" -> 38;
                    case "Dirección de entrega" -> 48;
                    case "Comuna" -> 24;
                    case "Fecha" -> 23;
                    case "Estado" -> 28;
                    case "Correo" -> 35;
                    case "Teléfono" -> 20;
                    case "Servicio" -> 45;
                    case "Dirección de obra" -> 48;
                    case "Descripción del cliente",
                         "Respuesta administrativa" -> 80;

                    default -> 22;

                };

                sheet.setColumnWidth(i, ancho * 256);

            }

            // Mantener visibles los encabezados

            sheet.createFreezePane(0, 4);

            // Filtros propios de Excel

            sheet.setAutoFilter(
                    new org.apache.poi.ss.util.CellRangeAddress(
                            3,
                            Math.max(3, numeroFila - 1),
                            0,
                            columnas.length - 1
                    )
            );

            // Hoja adicional para ventas y órdenes.
            // Los totales de órdenes se conservan en la primera hoja.
            if (detalles != null) {
                Sheet hojaDetalle = workbook.createSheet("Detalle de productos");

                String[] encabezadosDetalle = {
                        "ID Orden", "Cliente", "Servicio", "Cantidad",
                        "Precio unitario", "Subtotal", "Estado"
                };

                Row encabezadoDetalle = hojaDetalle.createRow(0);

                for (int i = 0; i < encabezadosDetalle.length; i++) {
                    Cell celda = encabezadoDetalle.createCell(i);
                    celda.setCellValue(encabezadosDetalle[i]);
                    celda.setCellStyle(estiloEncabezado);
                }

                int indice = 1;

                for (Object[] detalle : detalles) {
                    Row fila = hojaDetalle.createRow(indice++);

                    for (int i = 0; i < detalle.length; i++) {
                        Cell celda = fila.createCell(i);
                        Object valor = detalle[i];

                        if (valor instanceof Number numero) {
                            celda.setCellValue(numero.doubleValue());

                            if (i == 4 || i == 5) {
                                celda.setCellStyle(estiloMonto);
                            }
                        } else {
                            celda.setCellValue(valor == null ? "" : valor.toString());
                        }
                    }
                }

                int[] anchosDetalle = {12, 32, 55, 14, 20, 20, 28};

                for (int i = 0; i < anchosDetalle.length; i++) {
                    hojaDetalle.setColumnWidth(i, anchosDetalle[i] * 256);
                }

                hojaDetalle.createFreezePane(0, 1);
                hojaDetalle.setAutoFilter(
                        new org.apache.poi.ss.util.CellRangeAddress(
                                0, Math.max(0, indice - 1),
                                0, encabezadosDetalle.length - 1
                        )
                );
            }

            workbook.write(out);

            return new ByteArrayInputStream(out.toByteArray());

        }
    }
}
