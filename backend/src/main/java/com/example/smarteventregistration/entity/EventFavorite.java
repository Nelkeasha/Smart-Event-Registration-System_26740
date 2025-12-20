package com.example.smarteventregistration.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_favorites", uniqueConstraints = {
    @UniqueConstraint(name = "uk_user_event_favorite", columnNames = {"person_id", "event_id"})
})
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class EventFavorite {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "person_id", nullable = false)
    private Person person;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    public EventFavorite() {
        this.createdAt = LocalDateTime.now();
    }
    
    public EventFavorite(Person person, Event event) {
        this();
        this.person = person;
        this.event = event;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Person getPerson() {
        return person;
    }
    
    public void setPerson(Person person) {
        this.person = person;
    }
    
    public Event getEvent() {
        return event;
    }
    
    public void setEvent(Event event) {
        this.event = event;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}


