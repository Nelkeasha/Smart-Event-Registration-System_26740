package com.example.smarteventregistration.security.oauth2;

import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
import com.example.smarteventregistration.security.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PersonRepository personRepository;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");

        Person person = personRepository.findByEmail(email).orElseThrow();

        // Check for 2FA
        if (person.isTwoFactorEnabled()) {
            // Redirect to login page with params to trigger 2FA flow
            getRedirectStrategy().sendRedirect(request, response,
                    "http://localhost:5174/login?twoFactorRequired=true&email=" + email);
            return;
        }

        String token = jwtUtil.generate(email, Map.of("role", person.getRole().name()));

        // Redirect to Frontend with Token
        getRedirectStrategy().sendRedirect(request, response, "http://localhost:5174/oauth2/redirect?token=" + token);
    }
}
