package com.skillbridge.skillbridge_ai.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class TestController {

    @GetMapping("/api/test")
    public ResponseEntity<Map<String, String>> test(
            Authentication authentication) {

        return ResponseEntity.ok(
                Map.of(
                        "message", "JWT authentication successful",
                        "email", authentication.getName()
                )
        );
    }
}
