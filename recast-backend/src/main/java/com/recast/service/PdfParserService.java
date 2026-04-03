package com.recast.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.InputStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class PdfParserService {

    private final StorageService s3Service;

    public String extractText(String s3Key) {
        try (InputStream stream = s3Service.download(s3Key)) {
            byte[] bytes = stream.readAllBytes();
            try (PDDocument doc = Loader.loadPDF(bytes)) {

            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String text = stripper.getText(doc);

            if (text == null || text.isBlank()) {
                throw new RuntimeException("Could not extract text from PDF — the file may be image-based");
            }

            log.debug("Extracted {} characters from PDF {}", text.length(), s3Key);
            return text.trim();
            }
        } catch (Exception e) {
            log.error("PDF extraction failed for key {}", s3Key, e);
            throw new RuntimeException("Failed to parse resume PDF: " + e.getMessage(), e);
        }
    }
}
