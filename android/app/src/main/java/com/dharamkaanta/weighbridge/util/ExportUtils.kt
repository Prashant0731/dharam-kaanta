package com.dharamkaanta.weighbridge.util

import android.content.Context
import android.widget.Toast
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.data.model.Settings
import com.itextpdf.kernel.pdf.PdfDocument
import com.itextpdf.kernel.pdf.PdfWriter
import com.itextpdf.layout.Document
import com.itextpdf.layout.element.Cell
import com.itextpdf.layout.element.Paragraph
import com.itextpdf.layout.element.Table
import com.itextpdf.layout.properties.TextAlignment
import com.itextpdf.layout.properties.UnitValue
import com.itextpdf.io.font.constants.StandardFonts
import com.itextpdf.kernel.font.PdfFontFactory
import org.apache.poi.ss.usermodel.CellType
import org.apache.poi.xssf.usermodel.XSSFWorkbook
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object ExportUtils {
    
    enum class ExportFormat {
        EXCEL, PDF, WORD
    }
    
    fun exportEntries(
        context: Context,
        entries: List<Entry>,
        settings: Settings,
        format: ExportFormat
    ): File? {
        val timeStamp = SimpleDateFormat(\"yyyyMMdd_HHmmss\", Locale.getDefault()).format(Date())
        val fileName = \"Weighbridge_Report_\\"
        
        return when (format) {
            ExportFormat.EXCEL -> exportToExcel(context, entries, settings, fileName)
            ExportFormat.PDF -> exportToPdf(context, entries, settings, fileName)
            ExportFormat.WORD -> exportToWord(context, entries, settings, fileName)
        }
    }
    
    private fun exportToExcel(
        context: Context,
        entries: List<Entry>,
        settings: Settings,
        fileName: String
    ): File? {
        val workbook = XSSFWorkbook()
        val sheet = workbook.createSheet(\"Entries\")
        
        // Header row
        val headerRow = sheet.createRow(0)
        val headers = listOf(
            \"Invoice No\", \"Date\", \"Time\", \"Vehicle No\", \"Party Name\", 
            \"Material\", \"Gross (Kg)\", \"Tare (Kg)\", \"Net (Kg)\", 
            \"Entry/Exit\", \"Remark\", \"Operator\"
        )
        headers.forEachIndexed { index, header ->
            val cell = headerRow.createCell(index)
            cell.setCellValue(header)
            cell.cellStyle = workbook.createCellStyle().apply {
                val font = workbook.createFont()
                font.isBold = true
                setFont(font)
            }
        }
        
        // Data rows
        entries.forEachIndexed { rowIndex, entry ->
            val row = sheet.createRow(rowIndex + 1)
            val data = listOf(
                entry.invoiceNo,
                entry.date,
                entry.time,
                entry.vehicleNo,
                entry.partyName,
                entry.material,
                entry.gross.toString(),
                entry.tare.toString(),
                entry.netWeight.toString(),
                entry.entryExit,
                entry.remark,
                entry.operator
            )
            data.forEachIndexed { colIndex, value ->
                row.createCell(colIndex).setCellValue(value)
            }
        }
        
        // Auto-size columns
        headers.indices.forEach { sheet.autoSizeColumn(it) }
        
        // Save file
        val file = File(context.getExternalFilesDir(null), \"\.xlsx\")
        FileOutputStream(file).use { workbook.write(it) }
        workbook.close()
        return file
    }
    
    private fun exportToPdf(
        context: Context,
        entries: List<Entry>,
        settings: Settings,
        fileName: String
    ): File? {
        val file = File(context.getExternalFilesDir(null), \"\.pdf\")
        val writer = PdfWriter(file.absolutePath)
        val pdf = PdfDocument(writer)
        val document = Document(pdf)
        
        // Title
        val titleFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD)
        document.add(Paragraph(settings.title).setFont(titleFont).setFontSize(18).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(settings.subtitle).setFontSize(12).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(settings.address).setFontSize(10).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(\"GSTIN: \\").setFontSize(10).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(\"WEIGHBRIDGE REPORT\").setFont(titleFont).setFontSize(14).setTextAlignment(TextAlignment.CENTER).setMarginTop(20))
        document.add(Paragraph(\"Generated on: \\").setFontSize(10).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(\"\"))
        
        // Table
        val table = Table(UnitValue.createPercentArray(10)).useAllAvailableWidth()
        val headers = listOf(\"Invoice\", \"Date\", \"Time\", \"Vehicle\", \"Party\", \"Material\", \"Gross\", \"Tare\", \"Net\", \"Type\")
        headers.forEach { header ->
            table.addHeaderCell(Cell().add(Paragraph(header).setBold().setFontSize(8)).setTextAlignment(TextAlignment.CENTER))
        }
        
        entries.forEach { entry ->
            table.addCell(Cell().add(Paragraph(entry.invoiceNo).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.date).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.time).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.vehicleNo).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.partyName).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.material).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.gross.toString()).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.tare.toString()).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.netWeight.toString()).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(entry.entryExit).setFontSize(7)).setTextAlignment(TextAlignment.CENTER))
        }
        
        document.add(table)
        document.close()
        return file
    }
    
    private fun exportToWord(
        context: Context,
        entries: List<Entry>,
        settings: Settings,
        fileName: String
    ): File? {
        // For Word, we'll create a simple HTML-based doc that can be opened in Word
        val file = File(context.getExternalFilesDir(null), \"\.doc\")
        val htmlContent = StringBuilder()
        htmlContent.append(\"<html><head><meta charset='utf-8'></head><body>\")
        htmlContent.append(\"<h1 style='text-align:center'>\</h1>\")
        htmlContent.append(\"<h3 style='text-align:center'>\</h3>\")
        htmlContent.append(\"<p style='text-align:center'>\</p>\")
        htmlContent.append(\"<p style='text-align:center'>GSTIN: \</p>\")
        htmlContent.append(\"<h2 style='text-align:center'>WEIGHBRIDGE REPORT</h2>\")
        htmlContent.append(\"<p style='text-align:center'>Generated on: \</p>\")
        htmlContent.append(\"<table border='1' cellpadding='5' cellspacing='0' style='width:100%; border-collapse:collapse;'>\")
        htmlContent.append(\"<tr style='background:#f0f0f0;'>\")
        listOf(\"Invoice\", \"Date\", \"Time\", \"Vehicle\", \"Party\", \"Material\", \"Gross\", \"Tare\", \"Net\", \"Type\").forEach {
            htmlContent.append(\"<th>\</th>\")
        }
        htmlContent.append(\"</tr>\")
        
        entries.forEach { entry ->
            htmlContent.append(\"<tr>\")
            listOf(
                entry.invoiceNo, entry.date, entry.time, entry.vehicleNo, 
                entry.partyName, entry.material, entry.gross.toString(), 
                entry.tare.toString(), entry.netWeight.toString(), entry.entryExit
            ).forEach { value ->
                htmlContent.append(\"<td>\</td>\")
            }
            htmlContent.append(\"</tr>\")
        }
        
        htmlContent.append(\"</table></body></html>\")
        
        file.writeText(htmlContent.toString())
        return file
    }
    
    fun exportSlip(
        context: Context,
        entry: Entry,
        settings: Settings,
        format: ExportFormat
    ): File? {
        val timeStamp = SimpleDateFormat(\"yyyyMMdd_HHmmss\", Locale.getDefault()).format(Date())
        val fileName = \"Slip_\_\\"
        
        return when (format) {
            ExportFormat.PDF -> exportSlipToPdf(context, entry, settings, fileName)
            else -> exportSlipToPdf(context, entry, settings, fileName) // Default to PDF for slips
        }
    }
    
    private fun exportSlipToPdf(
        context: Context,
        entry: Entry,
        settings: Settings,
        fileName: String
    ): File? {
        val file = File(context.getExternalFilesDir(null), \"\.pdf\")
        val writer = PdfWriter(file.absolutePath)
        val pdf = PdfDocument(writer)
        val document = Document(pdf)
        
        val titleFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD)
        val normalFont = PdfFontFactory.createFont(StandardFonts.HELVETICA)
        
        // Header
        document.add(Paragraph(settings.title).setFont(titleFont).setFontSize(18).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(settings.subtitle).setFontSize(12).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(settings.address).setFontSize(10).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(\"GSTIN: \\").setFontSize(10).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(\"\"))
        document.add(Paragraph(\"VEHICLE WEIGHT REPORT\").setFont(titleFont).setFontSize(14).setTextAlignment(TextAlignment.CENTER).setMarginTop(10))
        document.add(Paragraph(\"\"))
        
        // Details table
        val table = Table(UnitValue.createPercentArray(3)).useAllAvailableWidth()
        
        fun addRow(label: String, value: String, isBold: Boolean = false) {
            table.addCell(Cell().add(Paragraph(label).setFont(normalFont).setFontSize(10)).setBorder(null))
            table.addCell(Cell().add(Paragraph(\":\")).setBorder(null).setTextAlignment(TextAlignment.CENTER))
            table.addCell(Cell().add(Paragraph(value).setFont(if (isBold) titleFont else normalFont).setFontSize(10)).setBorder(null))
        }
        
        addRow(\"Invoice No.\", entry.invoiceNo)
        addRow(\"Date / Time\", \"\ / \\")
        addRow(\"Vehicle No.\", entry.vehicleNo, true)
        addRow(\"Party Name\", entry.partyName.ifEmpty { \"-\" })
        addRow(\"Material\", entry.material.ifEmpty { \"-\" })
        addRow(\"Gross Weight\", \"\ Kg\")
        addRow(\"Tare Weight\", \"\ Kg\")
        addRow(\"Net Weight\", \"\ Kg\", true)
        addRow(\"Entry/Exit\", entry.entryExit)
        addRow(\"Operator\", entry.operator)
        addRow(\"Remark\", entry.remark.ifEmpty { \"-\" })
        
        document.add(table)
        document.add(Paragraph(\"\"))
        document.add(Paragraph(\"VEHICLE & WEIGHT PHOTOS\").setFont(titleFont).setFontSize(12).setTextAlignment(TextAlignment.CENTER))
        document.add(Paragraph(\"[Photos would be embedded here if available]\").setFontSize(10).setTextAlignment(TextAlignment.CENTER).setItalic())
        document.add(Paragraph(\"\"))
        document.add(Paragraph(\"Driver Signature\").setFontSize(10))
        document.add(Paragraph(\"Operator: \\").setFontSize(10))
        
        document.close()
        return file
    }
}