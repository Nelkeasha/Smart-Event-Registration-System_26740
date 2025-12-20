package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.EventFavorite;
import com.example.smarteventregistration.entity.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EventFavoriteRepository extends JpaRepository<EventFavorite, Long> {
    Optional<EventFavorite> findByPersonAndEvent(Person person, Event event);
    boolean existsByPersonAndEvent(Person person, Event event);
    List<EventFavorite> findByPerson(Person person);
    List<EventFavorite> findByEvent(Event event);
    long countByEvent(Event event);
    void deleteByPersonAndEvent(Person person, Event event);
}


