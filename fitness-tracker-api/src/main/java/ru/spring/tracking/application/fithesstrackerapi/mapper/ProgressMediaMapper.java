package ru.spring.tracking.application.fithesstrackerapi.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface ProgressMediaMapper {
    
    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "workoutId", source = "workout.id")
    @Mapping(target = "fileSize", expression = "java(media.getFileData() != null ? (long) media.getFileData().length : 0L)")
    @Mapping(target = "downloadUrl", expression = "java(\"/api/v1/media/\" + media.getId() + \"/download\")")
    ProgressMediaResponseDTO toResponse(ProgressMedia media);
    
    List<ProgressMediaResponseDTO> toResponseList(List<ProgressMedia> mediaList);
}