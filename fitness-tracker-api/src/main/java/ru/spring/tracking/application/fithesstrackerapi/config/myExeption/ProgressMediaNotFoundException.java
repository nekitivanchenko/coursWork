package ru.spring.tracking.application.fithesstrackerapi.config.myExeption;

public class ProgressMediaNotFoundException extends RuntimeException {
    public ProgressMediaNotFoundException(String message) {
        super(message);
    }
}
