package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.NotificationDTO;
import com.example.smarteventregistration.entity.Notification;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.mapper.NotificationMapper;
import com.example.smarteventregistration.service.NotificationService;
import com.example.smarteventregistration.service.PersonService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;
    private final PersonService personService;
    private final NotificationMapper notificationMapper;

    public NotificationController(NotificationService notificationService, PersonService personService, NotificationMapper notificationMapper) {
        this.notificationService = notificationService;
        this.personService = personService;
        this.notificationMapper = notificationMapper;
    }

    @PostMapping("/in-app/{personId}")
    public ResponseEntity<NotificationDTO> createInApp(@PathVariable Long personId,
                                                    @RequestParam String title,
                                                    @RequestParam String message) {
        Optional<Person> user = personService.getPersonById(personId);
        if (user.isEmpty()) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        Notification n = notificationService.createInApp(user.get(), title, message);
        return new ResponseEntity<>(notificationMapper.toDto(n), HttpStatus.CREATED);
    }

    @GetMapping("/user/{personId}")
    public ResponseEntity<List<NotificationDTO>> listForUser(@PathVariable Long personId) {
        Optional<Person> user = personService.getPersonById(personId);
        if (user.isEmpty()) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        return new ResponseEntity<>(notificationService.listForUser(user.get()).stream().map(notificationMapper::toDto).toList(), HttpStatus.OK);
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}


