package com.paarth.fmgc_supply_chain_tracker.service;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.paarth.fmgc_supply_chain_tracker.entity.Bid;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.util.Locale;

/**
 * Generates Digital Harvest and Transport Pass PDFs on the Java backend.
 */
@Service
public class TripPassPdfService {

    private static final Color BRAND_GREEN = new Color(18, 63, 46);
    private static final Color BRAND_LIGHT = new Color(235, 245, 240);
    private static final Color BORDER_MUTED = new Color(205, 214, 210);
    private static final Color TEXT_DARK = new Color(24, 30, 28);
    private static final Color TEXT_MUTED = new Color(86, 98, 94);

    public byte[] generatePassPdf(Trip trip, Bid winningBid) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font headerEyebrow = new Font(Font.HELVETICA, 8.5f, Font.BOLD, new Color(210, 238, 224));
            Font headerTitle = new Font(Font.HELVETICA, 16f, Font.BOLD, Color.WHITE);
            Font headerSub = new Font(Font.HELVETICA, 9f, Font.NORMAL, new Color(225, 240, 232));
            Font badgeFont = new Font(Font.HELVETICA, 9f, Font.BOLD, BRAND_GREEN);
            Font permitFont = new Font(Font.HELVETICA, 9.5f, Font.BOLD, Color.WHITE);
            Font labelFont = new Font(Font.HELVETICA, 9.5f, Font.BOLD, TEXT_MUTED);
            Font valueFont = new Font(Font.HELVETICA, 10.5f, Font.NORMAL, TEXT_DARK);
            Font valueBoldFont = new Font(Font.HELVETICA, 10.5f, Font.BOLD, BRAND_GREEN);
            Font footerFont = new Font(Font.HELVETICA, 8.5f, Font.NORMAL, TEXT_MUTED);

            String permitNo = valueOrDash(trip.getGatePassCode());
            String statusText = trip.getStatus() == null ? "OPEN" : trip.getStatus().toUpperCase(Locale.ROOT);

            PdfPTable banner = new PdfPTable(new float[]{3.4f, 1.3f});
            banner.setWidthPercentage(100);
            banner.setSpacingAfter(16f);

            PdfPCell titleCell = new PdfPCell();
            titleCell.setBackgroundColor(BRAND_GREEN);
            titleCell.setBorder(Rectangle.NO_BORDER);
            titleCell.setPadding(14f);
            titleCell.addElement(new Paragraph("GOVERNMENT OF MAHARASHTRA | SUGAR COMMISSIONERATE", headerEyebrow));
            Paragraph mainTitle = new Paragraph("Digital Harvest and Transport Pass", headerTitle);
            mainTitle.setSpacingBefore(3f);
            titleCell.addElement(mainTitle);
            Paragraph subTitle = new Paragraph("MahaCane Tracker Digital Harvest Pass & Mill Gate Transit Permit", headerSub);
            subTitle.setSpacingBefore(2f);
            titleCell.addElement(subTitle);
            banner.addCell(titleCell);

            PdfPCell statusCell = new PdfPCell();
            statusCell.setBackgroundColor(BRAND_GREEN);
            statusCell.setBorder(Rectangle.NO_BORDER);
            statusCell.setPadding(14f);
            statusCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            statusCell.setVerticalAlignment(Element.ALIGN_MIDDLE);

            PdfPTable pill = new PdfPTable(1);
            pill.setWidthPercentage(100);
            PdfPCell pillCell = new PdfPCell(new Phrase("awarded".equalsIgnoreCase(statusText) ? "CONFIRMED" : statusText, badgeFont));
            pillCell.setBackgroundColor(BRAND_LIGHT);
            pillCell.setBorder(Rectangle.NO_BORDER);
            pillCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            pillCell.setPadding(5f);
            pill.addCell(pillCell);
            statusCell.addElement(pill);

            Paragraph permitPara = new Paragraph(permitNo, permitFont);
            permitPara.setAlignment(Element.ALIGN_CENTER);
            permitPara.setSpacingBefore(6f);
            statusCell.addElement(permitPara);
            banner.addCell(statusCell);

            doc.add(banner);

            PdfPTable details = new PdfPTable(new float[]{1.45f, 3.05f});
            details.setWidthPercentage(100);
            details.setSpacingAfter(16f);

            double qtyMt = trip.getQuantityMt() == null ? 0.0 : trip.getQuantityMt();
            double qtyQtl = trip.getQuantityQuintals() == null ? qtyMt * 10.0 : trip.getQuantityQuintals();
            String qtyText = formatNumber(qtyMt) + " MT (" + formatNumber(qtyQtl) + " Qtl)";
            String plotText = valueOrDash(trip.getPlotAddress())
                    + (trip.getDistrict() != null && !trip.getDistrict().isBlank() ? ", " + trip.getDistrict().trim() : "");
            String harvestSchedule = valueOrDash(trip.getHarvestDate())
                    + (trip.getHarvestWindow() != null && !trip.getHarvestWindow().isBlank() ? " (" + trip.getHarvestWindow().trim() + ")" : "");
            String transporter = winningBid == null ? "-" : valueOrDash(winningBid.getTransporterName());
            String vehicle = winningBid == null ? "-"
                    : valueOrDash(winningBid.getVehicleRegNo())
                    + (winningBid.getVehicleType() != null && !winningBid.getVehicleType().isBlank() ? " (" + winningBid.getVehicleType().trim() + ")" : "");
            Double fareValue = winningBid != null ? winningBid.getProposedFareInr() : trip.getAwardedFareInr();
            String fareText = fareValue == null ? "-" : "INR " + formatInr(fareValue);

            addRow(details, "Trip ID", valueOrDash(trip.getTripId()), labelFont, valueFont, false);
            addRow(details, "Permit / Gate Pass", permitNo, labelFont, valueBoldFont, true);
            addRow(details, "Farmer", valueOrDash(trip.getFarmerName()), labelFont, valueFont, false);
            addRow(details, "Plot & Taluka", plotText, labelFont, valueFont, true);
            addRow(details, "Cane Variety", valueOrDash(trip.getCaneVariety()), labelFont, valueBoldFont, false);
            addRow(details, "Quantity", qtyText, labelFont, valueFont, true);
            addRow(details, "Destination Mill", valueOrDash(trip.getTargetMillName()), labelFont, valueFont, false);
            addRow(details, "Harvest Schedule", harvestSchedule, labelFont, valueFont, true);
            addRow(details, "Transporter", transporter, labelFont, valueFont, false);
            addRow(details, "Vehicle", vehicle, labelFont, valueFont, true);
            addRow(details, "Transport Fare", fareText, labelFont, valueBoldFont, false);
            addRow(details, "Harvest-to-Crush SLA", "Under 12 hours (Freshness Protected)", labelFont, valueBoldFont, true);

            doc.add(details);

            Paragraph footer = new Paragraph(
                    "Generated by MahaCane Tracker (Java Spring Backend) | Date: " + LocalDate.now(),
                    footerFont);
            footer.setAlignment(Element.ALIGN_LEFT);
            doc.add(footer);
        } catch (DocumentException ex) {
            throw new IllegalStateException("Failed to generate harvest pass PDF", ex);
        } finally {
            if (doc.isOpen()) {
                doc.close();
            }
        }
        return out.toByteArray();
    }

    private static void addRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont, boolean shaded) {
        Color bg = shaded ? new Color(248, 250, 249) : Color.WHITE;

        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBackgroundColor(bg);
        labelCell.setBorderColor(BORDER_MUTED);
        labelCell.setPadding(8f);
        table.addCell(labelCell);

        PdfPCell valCell = new PdfPCell(new Phrase(value, valueFont));
        valCell.setBackgroundColor(bg);
        valCell.setBorderColor(BORDER_MUTED);
        valCell.setPadding(8f);
        table.addCell(valCell);
    }

    private static String valueOrDash(String val) {
        return (val == null || val.isBlank()) ? "-" : val.trim();
    }

    private static String formatNumber(double value) {
        if (Math.rint(value) == value) {
            return Long.toString((long) value);
        }
        return String.format(Locale.ROOT, "%.2f", value);
    }

    private static String formatInr(double amount) {
        NumberFormat fmt = NumberFormat.getNumberInstance(Locale.of("en", "IN"));
        fmt.setMaximumFractionDigits(0);
        return fmt.format(Math.round(amount));
    }
}
