package ru.spring.tracking.application.fithesstrackerapi.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.ProgressMediaNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.UserNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.WorkoutNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.ProgressMediaCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.mapper.ProgressMediaMapper;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;
import ru.spring.tracking.application.fithesstrackerapi.service.InterfaceForService.ProgressMediaServiceInterface;
import ru.spring.tracking.application.fithesstrackerapi.specification.ProgressMediaSpecification;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.WorkoutRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.ProgressMediaRepository;
import ru.spring.tracking.application.fithesstrackerapi.security.CustomUserDetails;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProgressMediaService implements ProgressMediaServiceInterface {

    private final ProgressMediaRepository mediaRepository;
    private final UserRepository userRepository;
    private final WorkoutRepository workoutRepository;
    private final ProgressMediaMapper mediaMapper;
    private final CurrentUserService currentUserService;

    @Override
    public Page<ProgressMediaResponseDTO> findWithCriteria(ProgressMediaCriteriaDTO criteria, Pageable pageable) {
        Long userId = currentUserService.getCurrentUserId();

        Specification<ProgressMedia> spec = Specification.where(ProgressMediaSpecification.hasUserId(userId));

        if (criteria.getWorkoutType() != null) {
            spec = spec.and(ProgressMediaSpecification.hasWorkoutType(criteria.getWorkoutType()));
        }

        if (criteria.getStartDate() != null) {
            spec = spec.and(ProgressMediaSpecification.hasStartDate(criteria.getStartDate()));
        }

        if (criteria.getEndDate() != null) {
            spec = spec.and(ProgressMediaSpecification.hasEndDate(criteria.getEndDate()));
        }

        Page<ProgressMedia> media = mediaRepository.findAll(spec, pageable);
        return media.map(mediaMapper::toResponse);
    }

    @Override
    public List<ProgressMediaResponseDTO> getMediaByWorkoutType(String workoutType) {
        Long userId = currentUserService.getCurrentUserId();

        WorkoutType type;
        try {
            type = WorkoutType.valueOf(workoutType.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid workout type: " + workoutType);
        }

        List<ProgressMedia> mediaList = mediaRepository.findByUserIdAndWorkoutType(userId, type);
        return mediaMapper.toResponseList(mediaList);
    }

    @Override
    public List<ProgressMediaResponseDTO> getUserMedia() {
        Long userId = currentUserService.getCurrentUserId();
        return mediaMapper.toResponseList(mediaRepository.findByUserId(userId));
    }

    @Override
    public List<ProgressMediaResponseDTO> getWorkoutMedia(Long workoutId) {
        Long userId = currentUserService.getCurrentUserId();

        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new WorkoutNotFoundException("Workout not found with id: " + workoutId));

        if (!workout.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Access denied: Workout does not belong to user");
        }

        return mediaMapper.toResponseList(mediaRepository.findByUserIdAndWorkoutId(userId, workoutId));
    }

    @Override
    public ProgressMediaResponseDTO getMediaById(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        ProgressMedia media = mediaRepository.findById(id)
                .orElseThrow(() -> new ProgressMediaNotFoundException("Media not found with id: " + id));

        if (!media.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Access denied: Media does not belong to user");
        }

        return mediaMapper.toResponse(media);
    }

    @Override
    @Transactional
    public ProgressMediaResponseDTO uploadMedia(MultipartFile file, Long workoutId) throws IOException {
        Long userId = currentUserService.getCurrentUserId();
        MyUser user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with id: " + userId));

        Workout workout = null;
        if (workoutId != null) {
            workout = workoutRepository.findById(workoutId)
                    .orElseThrow(() -> new WorkoutNotFoundException("Workout not found with id: " + workoutId));

            if (!workout.getUser().getId().equals(userId)) {
                throw new AccessDeniedException("Access denied: Workout does not belong to user");
            }
        }

        ProgressMedia media = new ProgressMedia();
        media.setUser(user);
        media.setWorkout(workout);
        media.setFileName(file.getOriginalFilename());
        media.setFileData(file.getBytes());

        return mediaMapper.toResponse(mediaRepository.save(media));
    }

    @Override
    public byte[] downloadMedia(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        ProgressMedia media = mediaRepository.findById(id)
                .orElseThrow(() -> new ProgressMediaNotFoundException("Media not found with id: " + id));

        if (!media.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Access denied: Media does not belong to user");
        }

        return media.getFileData();
    }

    @Override
    @Transactional
    public void deleteMedia(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        ProgressMedia media = mediaRepository.findById(id)
                .orElseThrow(() -> new ProgressMediaNotFoundException("Media not found with id: " + id));

        if (!media.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Access denied: Media does not belong to user");
        }

        mediaRepository.delete(media);
    }
}