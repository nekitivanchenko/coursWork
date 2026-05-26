package ru.spring.tracking.application.fithesstrackerapi.config.myExeption;

public class WorkoutNotFoundException extends RuntimeException {
    public WorkoutNotFoundException(String message) {
        super(message);
    }
}
