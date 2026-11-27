package com.skillbridge.skillbridge_ai.service;

import org.apache.commons.compress.archivers.zip.ZipArchiveEntry;
import org.apache.commons.compress.archivers.zip.ZipFile;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Enumeration;
import java.util.Locale;
import java.util.Set;
import net.sourceforge.tess4j.ITesseract;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;

import java.awt.image.BufferedImage;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.rendering.ImageType;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.nio.file.Files;
import net.sourceforge.tess4j.ITesseract;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
@Service
public class FileTextExtractionService {

    private static final int MAX_FILE_SIZE = 10 * 1024 * 1024;
    private static final int MAX_TEXT_LENGTH = 100_000;
    private static final int MAX_ZIP_ENTRIES = 50;
    private static final int MAX_TOTAL_ZIP_SIZE = 20 * 1024 * 1024;

    private static final Set<String> TEXT_EXTENSIONS = Set.of(
            "txt", "java", "js", "jsx", "ts", "tsx",
            "py", "c", "cpp", "h", "html", "css",
            "xml", "json", "sql", "md", "yml", "yaml",
            "properties", "sh", "bat", "php", "go",
            "rs", "rb", "kt"
    );
    private static final Set<String> IMAGE_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "webp"
    );

    private final PdfTextService pdfTextService;

    public FileTextExtractionService(PdfTextService pdfTextService) {
        this.pdfTextService = pdfTextService;
    }

    public String extractText(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 10 MB: " + file.getOriginalFilename()
            );
        }

        String fileName = file.getOriginalFilename();

        if (fileName == null || !fileName.contains(".")) {
            throw new IllegalArgumentException("Unsupported file format");
        }

        String extension = getExtension(fileName);
        byte[] bytes = file.getBytes();

        switch (extension) {
            case "pdf":
                return extractPdfBytes(bytes);

            case "jpg":
            case "jpeg":
            case "png":
            case "webp":
                return extractImageText(bytes, extension);
            case "docx":
                return extractDocx(bytes);

            case "zip":
                return extractZip(bytes);

            default:
                if (TEXT_EXTENSIONS.contains(extension)) {
                    return new String(bytes, StandardCharsets.UTF_8);
                }

                throw new IllegalArgumentException(
                        "Content extraction is not supported for: " + extension
                );
        }
    }

    private String extractDocx(byte[] bytes) throws IOException {

        try (InputStream inputStream = new ByteArrayInputStream(bytes);
             XWPFDocument document = new XWPFDocument(inputStream);
             XWPFWordExtractor extractor =
                     new XWPFWordExtractor(document)) {

            return limitText(extractor.getText());
        }
    }

    private String extractImageText(byte[] bytes, String extension)
            throws IOException {

        BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));

        if (image == null) {
            throw new IOException("Unable to read the uploaded image.");
        }

        ITesseract tesseract = new Tesseract();

        tesseract.setDatapath(
                "C:\\Program Files\\Tesseract-OCR\\tessdata"
        );

        tesseract.setLanguage("eng");

        try {
            String extractedText = tesseract.doOCR(image);

            if (extractedText == null || extractedText.isBlank()) {
                throw new IOException(
                        "No readable text found in the uploaded image."
                );
            }

            return limitText(extractedText);

        } catch (TesseractException e) {
            throw new IOException("Image OCR failed.", e);
        }
    }

    private String extractZip(byte[] bytes) throws IOException {

        StringBuilder result = new StringBuilder();
        int entryCount = 0;
        long totalExtractedSize = 0;

        try (ZipFile zipFile = new ZipFile(
                new java.io.File(createTemporaryZip(bytes)))) {

            Enumeration<ZipArchiveEntry> entries = zipFile.getEntries();

            while (entries.hasMoreElements()) {

                ZipArchiveEntry entry = entries.nextElement();

                if (entry.isDirectory()) {
                    continue;
                }

                entryCount++;

                if (entryCount > MAX_ZIP_ENTRIES) {
                    throw new IllegalArgumentException(
                            "ZIP contains too many files. Maximum allowed: 50"
                    );
                }

                String name = entry.getName();

                if (name.startsWith("/")
                        || name.contains("../")
                        || name.contains("\\")) {
                    continue;
                }

                String extension = getExtension(name);

                if (!TEXT_EXTENSIONS.contains(extension)
                        && !extension.equals("pdf")
                        && !extension.equals("docx")) {
                    continue;
                }

                try (InputStream inputStream = zipFile.getInputStream(entry)) {

                    byte[] content = inputStream.readNBytes(
                            MAX_TOTAL_ZIP_SIZE + 1
                    );

                    totalExtractedSize += content.length;

                    if (totalExtractedSize > MAX_TOTAL_ZIP_SIZE) {
                        throw new IllegalArgumentException(
                                "Extracted ZIP content exceeds 20 MB"
                        );
                    }

                    result.append("\n\n--- FILE: ")
                            .append(name)
                            .append(" ---\n");

                    if (extension.equals("pdf")) {
                        result.append(
                                extractPdfBytes(content)
                        );
                    } else if (extension.equals("docx")) {
                        result.append(extractDocx(content));
                    } else {
                        result.append(
                                new String(content, StandardCharsets.UTF_8)
                        );
                    }

                    if (result.length() > MAX_TEXT_LENGTH) {
                        break;
                    }
                }
            }
        } finally {
            // Temporary ZIP file is deleted after extraction.
        }

        return limitText(result.toString());
    }

    private String extractPdfBytes(byte[] bytes) throws IOException {

        try (org.apache.pdfbox.pdmodel.PDDocument document =
                     org.apache.pdfbox.Loader.loadPDF(bytes)) {

            // First try normal PDF text extraction
            org.apache.pdfbox.text.PDFTextStripper stripper =
                    new org.apache.pdfbox.text.PDFTextStripper();

            String extractedText = stripper.getText(document);

            // If readable text exists, return it directly
            if (extractedText != null && extractedText.trim().length() > 30) {
                return limitText(extractedText);
            }

            // Otherwise, use OCR for scanned PDF
            ITesseract tesseract = new Tesseract();

            tesseract.setDatapath(
                    "C:\\Program Files\\Tesseract-OCR\\tessdata"
            );

            tesseract.setLanguage("eng");

            PDFRenderer renderer = new PDFRenderer(document);

            StringBuilder ocrResult = new StringBuilder();

            int totalPages = document.getNumberOfPages();
            int pagesToProcess = Math.min(totalPages, 10);

            for (int page = 0; page < pagesToProcess; page++) {

                BufferedImage image = renderer.renderImageWithDPI(
                        page, 200, ImageType.RGB
                );

                try {
                    String pageText = tesseract.doOCR(image);

                    ocrResult.append("\n\n--- PAGE ")
                            .append(page + 1)
                            .append(" ---\n")
                            .append(pageText);

                } catch (TesseractException e) {
                    throw new IOException(
                            "OCR failed on PDF page " + (page + 1), e
                    );
                }

                if (ocrResult.length() > MAX_TEXT_LENGTH) {
                    break;
                }
            }

            if (totalPages > pagesToProcess) {
                ocrResult.append(
                        "\n\n[Only first 10 pages were processed]"
                );
            }

            if (ocrResult.toString().isBlank()) {
                throw new IOException("No readable text found in PDF.");
            }

            return limitText(ocrResult.toString());
        }
    }

    private String createTemporaryZip(byte[] bytes) throws IOException {

        java.nio.file.Path tempFile =
                java.nio.file.Files.createTempFile("skillbridge-", ".zip");

        java.nio.file.Files.write(tempFile, bytes);

        tempFile.toFile().deleteOnExit();

        return tempFile.toString();
    }

    private String getExtension(String fileName) {

        int dotIndex = fileName.lastIndexOf('.');

        if (dotIndex < 0) {
            return "";
        }

        return fileName.substring(dotIndex + 1)
                .toLowerCase(Locale.ROOT);
    }

    private String limitText(String text) {

        if (text == null) {
            return "";
        }

        if (text.length() > MAX_TEXT_LENGTH) {
            return text.substring(0, MAX_TEXT_LENGTH)
                    + "\n\n[Content truncated due to size limit]";
        }

        return text;
    }
}