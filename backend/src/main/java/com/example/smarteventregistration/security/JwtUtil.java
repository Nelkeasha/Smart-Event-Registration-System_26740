package com.example.smarteventregistration.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.Key;
import java.util.Date;
import java.util.Map;

import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;

@Component
public class JwtUtil {
    private static final Logger logger = LoggerFactory.getLogger(JwtUtil.class);

    private final Key key;
    private final long ttlMillis;

    public JwtUtil(@Value("${security.jwt.secret:ZmFrZVN1cGVyU2VjcmV0TG9uZ0Jhc2U2NA==}") String base64Secret,
            @Value("${security.jwt.ttlMillis:3600000}") long ttlMillis) {
        try {
            // Decode the base64 secret
            byte[] keyBytes = Decoders.BASE64.decode(base64Secret);

            // Log key information for debugging
            logger.info("JWT Key initialized - Bits: {}, Bytes: {}",
                    keyBytes.length * 8, keyBytes.length);

            // Create the key
            this.key = Keys.hmacShaKeyFor(keyBytes);
            this.ttlMillis = ttlMillis;

            logger.info("JWT Util initialized successfully");

        } catch (Exception e) {
            logger.error("Failed to initialize JWT Util", e);
            throw new RuntimeException("JWT initialization failed", e);
        }
    }

    public String generate(String subject, Map<String, Object> claims) {
        try {
            long now = System.currentTimeMillis();
            return Jwts.builder()
                    .setSubject(subject)
                    .addClaims(claims)
                    .setIssuedAt(new Date(now))
                    .setExpiration(new Date(now + ttlMillis))
                    .signWith(key, SignatureAlgorithm.HS256)
                    .compact();
        } catch (Exception e) {
            logger.error("Error generating JWT token", e);
            throw new RuntimeException("Token generation failed", e);
        }
    }

    public JwsPayload parse(String jwt) {
        try {
            var parser = Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build();
            var claimsJws = parser.parseClaimsJws(jwt);
            return new JwsPayload(claimsJws.getBody().getSubject(), claimsJws.getBody());
        } catch (Exception e) {
            logger.error("Error parsing JWT token", e);
            throw new RuntimeException("Token parsing failed", e);
        }
    }

    public static class JwsPayload {
        public final String subject;
        public final Claims claims;

        public JwsPayload(String subject, Claims claims) {
            this.subject = subject;
            this.claims = claims;
        }
    }
}