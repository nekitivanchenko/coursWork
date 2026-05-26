package ru.spring.tracking.application.fithesstrackerapi.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface WorkoutMapper {
    
    WorkoutResponseDTO toResponse(Workout workout);
    
    Workout toEntity(WorkoutRequestDTO request);
    
    List<WorkoutResponseDTO> toResponseList(List<Workout> workouts);
}