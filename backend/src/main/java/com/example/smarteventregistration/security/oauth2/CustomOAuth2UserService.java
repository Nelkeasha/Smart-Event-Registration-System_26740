package com.example.smarteventregistration.security.oauth2;

import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    @Autowired
    private PersonRepository personRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        Map<String, Object> attributes = oAuth2User.getAttributes();

        String email = (String) attributes.get("email");
        String firstName = (String) attributes.get("given_name");
        String lastName = (String) attributes.get("family_name");

        // Handle user sync
        Optional<Person> userOptional = personRepository.findByEmail(email);
        Person person;
        if (userOptional.isPresent()) {
            person = userOptional.get();
            // Assign Provider if not present (Migration) or Update
            if (person.getProvider() == null) {
                person.setProvider(Person.AuthProvider.GOOGLE);
                personRepository.save(person);
            }
        } else {
            person = new Person();
            person.setEmail(email);
            person.setFirstName(firstName != null ? firstName : "Google");
            person.setLastName(lastName != null ? lastName : "User");
            person.setProvider(Person.AuthProvider.GOOGLE);
            person.setEnabled(true); // Google verified
            person.setRole(Person.Role.ATTENDEE);
            person.setCreatedAt(LocalDateTime.now());
            // Need a dummy password or handle passwordless
            person.setPasswordHash("");
            personRepository.save(person);
        }

        return oAuth2User;
    }
}
