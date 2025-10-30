package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Notification;
import com.example.smarteventregistration.entity.Person;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserOrderByCreatedAtDesc(Person user);
    List<Notification> findByStatus(Notification.Status status);
}


