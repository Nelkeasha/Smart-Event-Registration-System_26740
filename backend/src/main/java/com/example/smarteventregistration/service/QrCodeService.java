package com.example.smarteventregistration.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

// Factory Method pattern: callers pass raw data and a size; this service decides
// which encoder and image format to use, decoupling QR generation details from business logic.
@Service
public class QrCodeService {
    public byte[] generatePng(String data, int size) {
        try {
            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            BitMatrix matrix = qrCodeWriter.encode(data, BarcodeFormat.QR_CODE, size, size);
            // ByteArrayOutputStream keeps the image in memory — avoids writing temp files to disk.
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", output);
            return output.toByteArray();
        } catch (WriterException | IOException e) {
            throw new RuntimeException("Failed to generate QR PNG", e);
        }
    }
}


