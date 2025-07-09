package com.pfe.backend.auth;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/aut")
@RequiredArgsConstructor
public class authController {
    private final AuthenticationService service;
    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(
            @RequestBody RegisterRequest request
    ) {
        return ResponseEntity.ok(service.register(request));
    }
    @PostMapping("/authenticate")
    public ResponseEntity<AuthenticationResponse> authenticate(HttpServletRequest request1,
                                                               @RequestBody AuthenticationRequest request,
                                                               HttpServletResponse response
    ) {
        String origin = request1.getHeader("Origin");
        String xForwardedProto = request1.getHeader("X-Forwarded-Proto");
        boolean isSecure = request1.isSecure() ||
                "https".equals(xForwardedProto) ||
                (origin != null && origin.startsWith("https://"));

        boolean isLocalhost = origin != null && origin.contains("localhost");


        AuthenticationResponse authResponse = service.authenticate(request);

        // Création du cookie JWT
        Cookie jwtCookie = new Cookie("jwt", authResponse.getAccessToken());
        // Pas de méthode setSameSite : ajout manuel de l'attribut SameSite
        jwtCookie.setHttpOnly(true);
        jwtCookie.setPath("/");
        jwtCookie.setMaxAge(24 * 60 * 60);
        if (isSecure) {
            jwtCookie.setSecure(true);
        }
        response.addCookie(jwtCookie);

        String sameSite = isLocalhost ? "Lax" : "None";
        String cookieHeader = String.format(
                "jwt=%s; HttpOnly; Path=/; Max-Age=%d; SameSite=%s%s",
                authResponse.getAccessToken(),
                24 * 60 * 60,
                sameSite,
                isSecure ? "; Secure" : ""
        );

        response.setHeader("Set-Cookie", cookieHeader);

        // Logs pour debugging
        System.out.println("=== COOKIE CONFIGURATION ===");
        System.out.println("Origin: " + origin);
        System.out.println("X-Forwarded-Proto: " + xForwardedProto);
        System.out.println("Is Secure: " + isSecure);
        System.out.println("Is Localhost: " + isLocalhost);
        System.out.println("============================");

        // Optionnel : ne pas renvoyer le token dans le body si tu veux plus de sécurité
        return ResponseEntity.ok(authResponse);

    }
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        Cookie cookie = new Cookie("jwt", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        return ResponseEntity.ok("Logged out");
    }
    @GetMapping("/currentUser")
    public ResponseEntity<?> getCurrentUser() {
        return ResponseEntity.ok(service.getCurrentUser());
    }

}
