package ru.spring.tracking.application.fithesstrackerapi.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({"/dashboard", "/workouts", "/media", "/profile"})
    public String forwardToIndex() {
        return "forward:/index.html";
    }

    @GetMapping({"/dashboard.html", "/workouts.html", "/media.html", "/profile.html"})
    public String redirectLegacy(HttpServletRequest request) {
        return "redirect:" + request.getRequestURI().replace(".html", "");
    }
}
