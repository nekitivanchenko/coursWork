package ru.spring.tracking.application.fithesstrackerapi.config.myExeption;

public class AccessDeniedException extends RuntimeException {
    public AccessDeniedException(String message) {
        super(message);
    }
}
