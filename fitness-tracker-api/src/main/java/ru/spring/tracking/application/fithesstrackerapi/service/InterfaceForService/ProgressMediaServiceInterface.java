package ru.spring.tracking.application.fithesstrackerapi.service.InterfaceForService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.ProgressMediaCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;

import java.io.IOException;
import java.util.List;

public interface ProgressMediaServiceInterface {
    Page<ProgressMediaResponseDTO> findWithCriteria(ProgressMediaCriteriaDTO criteria, Pageable pageable);
    List<ProgressMediaResponseDTO> getMediaByWorkoutType(String workoutType);
    List<ProgressMediaResponseDTO> getUserMedia();
    List<ProgressMediaResponseDTO> getWorkoutMedia(Long workoutId);
    ProgressMediaResponseDTO getMediaById(Long id);
    ProgressMediaResponseDTO uploadMedia(MultipartFile file, Long workoutId) throws IOException;
    byte[] downloadMedia(Long id);
    void deleteMedia(Long id);
}