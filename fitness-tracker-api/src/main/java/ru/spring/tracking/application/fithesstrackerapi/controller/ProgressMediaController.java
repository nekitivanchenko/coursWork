package ru.spring.tracking.application.fithesstrackerapi.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import ru.spring.tracking.application.fithesstrackerapi.SwaggerInterfaces.ProgressMediaControllerDocs;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.ProgressMediaCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.service.ProgressMediaService;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/media")
@RequiredArgsConstructor
public class ProgressMediaController implements ProgressMediaControllerDocs {

    private final ProgressMediaService mediaService;

    @PostMapping("/filter")
    @Override
    public ResponseEntity<Page<ProgressMediaResponseDTO>> getMediaWithFilters(
            @RequestBody ProgressMediaCriteriaDTO criteria,
            @PageableDefault(size = 20, sort = "uploadedAt") Pageable pageable) {
        return ResponseEntity.ok(mediaService.findWithCriteria(criteria, pageable));
    }

    @GetMapping("/type/{workoutType}")
    @Override
    public ResponseEntity<List<ProgressMediaResponseDTO>> getMediaByWorkoutType(@PathVariable String workoutType) {
        return ResponseEntity.ok(mediaService.getMediaByWorkoutType(workoutType));
    }

    @GetMapping
    @Override
    public ResponseEntity<List<ProgressMediaResponseDTO>> getUserMedia() {
        return ResponseEntity.ok(mediaService.getUserMedia());
    }

    @GetMapping("/workout/{workoutId}")
    @Override
    public ResponseEntity<List<ProgressMediaResponseDTO>> getWorkoutMedia(@PathVariable Long workoutId) {
        return ResponseEntity.ok(mediaService.getWorkoutMedia(workoutId));
    }

    @GetMapping("/{id}")
    @Override
    public ResponseEntity<ProgressMediaResponseDTO> getMediaById(@PathVariable Long id) {
        return ResponseEntity.ok(mediaService.getMediaById(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Override
    public ResponseEntity<ProgressMediaResponseDTO> uploadMedia(@RequestParam("file") MultipartFile file,
                                                                @RequestParam(value = "workoutId", required = false) Long workoutId) throws IOException {
        return ResponseEntity.status(HttpStatus.CREATED).body(mediaService.uploadMedia(file, workoutId));
    }

    @GetMapping("/{id}/download")
    @Override
    public ResponseEntity<Resource> downloadMedia(@PathVariable Long id) {
        byte[] fileData = mediaService.downloadMedia(id);
        ByteArrayResource resource = new ByteArrayResource(fileData);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"media_" + id + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(fileData.length)
                .body(resource);
    }

    @DeleteMapping("/{id}")
    @Override
    public ResponseEntity<Void> deleteMedia(@PathVariable Long id) {
        mediaService.deleteMedia(id);
        return ResponseEntity.noContent().build();
    }
}