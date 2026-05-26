package ru.spring.tracking.application.fithesstrackerapi.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.UserRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.UserResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface UserMapper {
    
    UserResponseDTO toResponse(MyUser user);
    
    MyUser toEntity(UserRequestDTO request);
    
    List<UserResponseDTO> toResponseList(List<MyUser> users);
}