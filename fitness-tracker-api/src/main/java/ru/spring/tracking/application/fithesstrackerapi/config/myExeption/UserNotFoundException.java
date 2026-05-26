package ru.spring.tracking.application.fithesstrackerapi.config.myExeption;

public class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(String message) {
        super(message);
    }
}
