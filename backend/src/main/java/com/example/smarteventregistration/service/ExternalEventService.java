package com.example.smarteventregistration.service;

import com.example.smarteventregistration.dto.ExternalEventDTO;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.List;

// Facade pattern: single method hides all Ticketmaster API complexity from callers.
// Adapter pattern: adapt() converts Ticketmaster's nested JSON into our flat ExternalEventDTO.
@Service
public class ExternalEventService {

    private static final String TICKETMASTER_URL = "https://app.ticketmaster.com/discovery/v2/events.json";

    @Value("${ticketmaster.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate;

    public ExternalEventService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public List<ExternalEventDTO> fetchEvents(String keyword, String city, int size) {
        String url = UriComponentsBuilder.fromHttpUrl(TICKETMASTER_URL)
                .queryParam("apikey", apiKey)
                .queryParam("size", size)
                .queryParam("sort", "date,asc")
                .queryParam("keyword", keyword == null || keyword.isBlank() ? null : keyword)
                .queryParam("city", city == null || city.isBlank() ? null : city)
                .build()
                .toUriString();

        try {
            JsonNode body = restTemplate.getForObject(url, JsonNode.class);
            if (body == null || !body.has("_embedded")) return List.of();

            List<ExternalEventDTO> result = new ArrayList<>();
            for (JsonNode event : body.path("_embedded").path("events")) {
                result.add(adapt(event));
            }
            return result;
        } catch (Exception e) {
            // Return empty list if API is unreachable rather than crashing the homepage
            return List.of();
        }
    }

    // Adapter: maps Ticketmaster's nested JSON structure to our flat DTO
    private ExternalEventDTO adapt(JsonNode event) {
        ExternalEventDTO dto = new ExternalEventDTO();
        dto.setId(event.path("id").asText());
        dto.setName(event.path("name").asText());
        dto.setDate(event.path("dates").path("start").path("localDate").asText());
        dto.setTime(event.path("dates").path("start").path("localTime").asText("TBA"));
        dto.setTicketUrl(event.path("url").asText());

        // Pick the widest available image for best display quality
        JsonNode images = event.path("images");
        if (images.isArray() && !images.isEmpty()) {
            String bestUrl = images.get(0).path("url").asText();
            for (JsonNode img : images) {
                if (img.path("width").asInt(0) >= 640) {
                    bestUrl = img.path("url").asText();
                    break;
                }
            }
            dto.setImageUrl(bestUrl);
        }

        // Category from the top-level classification segment
        JsonNode classifications = event.path("classifications");
        if (classifications.isArray() && !classifications.isEmpty()) {
            dto.setCategory(classifications.get(0).path("segment").path("name").asText("General"));
        }

        // Venue, city, country from the embedded venue
        JsonNode venues = event.path("_embedded").path("venues");
        if (venues.isArray() && !venues.isEmpty()) {
            JsonNode venue = venues.get(0);
            dto.setVenue(venue.path("name").asText(""));
            dto.setCity(venue.path("city").path("name").asText(""));
            dto.setCountry(venue.path("country").path("name").asText(""));
        }

        return dto;
    }
}
