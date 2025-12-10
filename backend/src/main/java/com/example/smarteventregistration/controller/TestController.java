package com.example.smarteventregistration.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TestController {

    @GetMapping("/test")
    public String test() {
        return "API is working! Server is running successfully! 🎉";
    }

    @GetMapping("/hello")
    public String hello() {
        return "Hello from Smart Event Registration API! Your application is running!";
    }

    @GetMapping("/status")
    public String status() {
        return "Application status: RUNNING ✅";
    }
}