package com.example.smarteventregistration.security.oauth2;

import com.example.smarteventregistration.util.CookieUtils;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class FrontendUrlCookieFilter extends OncePerRequestFilter {

    public static final String REDIRECT_URI_PARAM_COOKIE_NAME = "redirect_uri";
    private static final int cookieExpireSeconds = 180;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        if (request.getRequestURI().startsWith("/oauth2/authorization/")) {
            String referer = request.getHeader("Referer");
            if (referer != null
                    && (referer.startsWith("http://localhost:") || referer.startsWith("https://localhost:"))) {
                // Strip trailing slash if present to be clean
                if (referer.endsWith("/")) {
                    referer = referer.substring(0, referer.length() - 1);
                }
                CookieUtils.addCookie(response, REDIRECT_URI_PARAM_COOKIE_NAME, referer, cookieExpireSeconds);
            }
        }

        filterChain.doFilter(request, response);
    }
}
