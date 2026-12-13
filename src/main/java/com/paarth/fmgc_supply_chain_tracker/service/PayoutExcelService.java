package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Persists confirmed mill weighbridge payouts into an Excel (.xlsx) workbook
 * and generates downloadable .xlsx exports for mill operators.
 */
@Service
public class PayoutExcelService {

    private static final Logger log = LoggerFactory.getLogger(PayoutExcelService.class);
    private static final String SHEET_NAME = "Confirmed Payouts";
    private static final String[] HEADERS = {
            "Batch ID", "Confirmed At", "Arrival / Date", "Mill ID", "Trip ID",
            "Farmer ID", "Farmer Name", "Cane Variety", "Gross Wt (MT)", "Tare Wt (MT)",
            "Trash (%)", "Net Weight (MT)", "Pol (%)", "Brix (%)", "Recovery / CCS (%)",
            "Final Rate (INR/MT)", "Total Farmer Payout (INR)", "Confirmed By"
    };

    private final Path workbookPath;

    public PayoutExcelService(@Value("${app.mill.payout-excel-path:data/mill-payouts.xlsx}") String path) {
        this.workbookPath = Paths.get(path);
    }

    /** Appends a confirmed payout batch to the persistent Excel workbook on disk. */
    public synchronized void appendConfirmedBatch(WeighbridgeBatch batch) {
        if (batch == null) return;
        try {
            if (workbookPath.getParent() != null) {
                Files.createDirectories(workbookPath.getParent());
            }
            try (Workbook workbook = openOrCreateWorkbook()) {
                Sheet sheet = workbook.getSheet(SHEET_NAME);
                if (sheet == null) {
                    sheet = createSheetWithHeader(workbook);
                }
                int nextRow = sheet.getLastRowNum() + 1;
                if (nextRow == 1 && sheet.getRow(0) == null) {
                    writeHeaderRow(workbook, sheet);
                    nextRow = 1;
                }
                writeBatchRow(sheet.createRow(nextRow), batch);
                try (OutputStream out = Files.newOutputStream(workbookPath)) {
                    workbook.write(out);
                }
            }
        } catch (IOException ex) {
            log.warn("Could not write confirmed payout {} to Excel workbook {}: {}",
                    batch.getBatchId(), workbookPath, ex.getMessage());
        }
    }

    /** Generates an in-memory .xlsx workbook containing all supplied batches. */
    public byte[] exportWorkbookBytes(List<WeighbridgeBatch> batches) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = createSheetWithHeader(workbook);
            int rowIndex = 1;
            if (batches != null) {
                for (WeighbridgeBatch batch : batches) {
                    writeBatchRow(sheet.createRow(rowIndex++), batch);
                }
            }
            for (int col = 0; col < HEADERS.length; col++) {
                sheet.setColumnWidth(col, 4800);
            }
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to generate payout Excel workbook", ex);
        }
    }

    private Workbook openOrCreateWorkbook() throws IOException {
        if (Files.exists(workbookPath) && Files.size(workbookPath) > 0) {
            try (InputStream in = Files.newInputStream(workbookPath)) {
                return WorkbookFactory.create(in);
            }
        }
        Workbook workbook = new XSSFWorkbook();
        createSheetWithHeader(workbook);
        return workbook;
    }

    private Sheet createSheetWithHeader(Workbook workbook) {
        Sheet sheet = workbook.createSheet(SHEET_NAME);
        writeHeaderRow(workbook, sheet);
        return sheet;
    }

    private void writeHeaderRow(Workbook workbook, Sheet sheet) {
        Row header = sheet.createRow(0);
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        style.setFont(font);
        for (int i = 0; i < HEADERS.length; i++) {
            Cell cell = header.createCell(i);
            cell.setCellValue(HEADERS[i]);
            cell.setCellStyle(style);
        }
    }

    private void writeBatchRow(Row row, WeighbridgeBatch b) {
        row.createCell(0).setCellValue(safe(b.getBatchId()));
        row.createCell(1).setCellValue(b.getConfirmedAt() != null
                ? b.getConfirmedAt().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)
                : "");
        row.createCell(2).setCellValue(b.getArrivedAt() != null
                ? b.getArrivedAt().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)
                : safe(b.getTimestamp()));
        row.createCell(3).setCellValue(safe(b.getMillId()));
        row.createCell(4).setCellValue(safe(b.getTripId()));
        row.createCell(5).setCellValue(safe(b.getFarmerId()));
        row.createCell(6).setCellValue(safe(b.getFarmerName()));
        row.createCell(7).setCellValue(safe(b.getCaneVariety()));
        row.createCell(8).setCellValue(num(b.getGrossWeightMt()));
        row.createCell(9).setCellValue(num(b.getTareWeightMt()));
        row.createCell(10).setCellValue(num(b.getTrashDeductionPct()));
        row.createCell(11).setCellValue(num(b.getNetPayableMt()));
        row.createCell(12).setCellValue(num(b.getPolPct()));
        row.createCell(13).setCellValue(num(b.getBrixPct()));
        row.createCell(14).setCellValue(num(b.getEstimatedRecoveryPct()));
        row.createCell(15).setCellValue(num(b.getFinalRatePerMt()));
        row.createCell(16).setCellValue(num(b.getTotalPayableInr()));
        row.createCell(17).setCellValue(safe(b.getConfirmedBy()));
    }

    private static String safe(String value) {
        return value == null ? "" : value;
    }

    private static double num(Double value) {
        return value == null ? 0.0 : value;
    }
}
