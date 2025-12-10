package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.entity.VerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface VerificationTokenRepository extends JpaRepository<VerificationToken, Long> {

    VerificationToken findByToken(String token);

    VerificationToken findByUser(Person user);

    void deleteByExpiryDateLessThan(LocalDateTime now);
}
