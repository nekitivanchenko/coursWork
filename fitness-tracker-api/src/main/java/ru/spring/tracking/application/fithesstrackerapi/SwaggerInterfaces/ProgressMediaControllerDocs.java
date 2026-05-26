package ru.spring.tracking.application.fithesstrackerapi.SwaggerInterfaces;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.multipart.MultipartFile;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.ProgressMediaCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ErrorResponse;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;

import java.io.IOException;
import java.util.List;

@Tag(name = "Progress Media", description = "Progress media file management API")
public interface ProgressMediaControllerDocs {
    
    @Operation(
            summary = "Filter media files",
            description = "Search media files with filters and pagination"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Media files retrieved successfully",
                    content = @Content(schema = @Schema(implementation = Page.class))),
            @ApiResponse(responseCode = "400", description = "Invalid filter parameters",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
     ResponseEntity<Page<ProgressMediaResponseDTO>> getMediaWithFilters(
            @RequestBody ProgressMediaCriteriaDTO criteria,
            @PageableDefault(size = 20, sort = "uploadedAt") Pageable pageable);

    @Operation(
            summary = "Get media by workout type",
            description = "Retrieve media files by workout type"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Media files retrieved successfully",
                    content = @Content(schema = @Schema(implementation = ProgressMediaResponseDTO[].class))),
            @ApiResponse(responseCode = "400", description = "Invalid workout type",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<List<ProgressMediaResponseDTO>> getMediaByWorkoutType(
            @Parameter(description = "Workout type", required = true, example = "cardio")
            String workoutType);

    @Operation(
            summary = "Get user media",
            description = "Retrieve all media files for current user"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Media files retrieved successfully",
                    content = @Content(schema = @Schema(implementation = ProgressMediaResponseDTO[].class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<List<ProgressMediaResponseDTO>> getUserMedia();

    @Operation(
            summary = "Get workout media",
            description = "Retrieve media files for specific workout"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Media files retrieved successfully",
                    content = @Content(schema = @Schema(implementation = ProgressMediaResponseDTO[].class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Workout not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<List<ProgressMediaResponseDTO>> getWorkoutMedia(
            @Parameter(description = "Workout ID", required = true, example = "1")
            Long workoutId);

    @Operation(
            summary = "Get media by ID",
            description = "Retrieve specific media file information"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Media file found",
                    content = @Content(schema = @Schema(implementation = ProgressMediaResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Media file not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<ProgressMediaResponseDTO> getMediaById(
            @Parameter(description = "Media file ID", required = true, example = "1")
            Long id);

    @Operation(
            summary = "Upload media file",
            description = "Upload new media file. Supported formats: images, videos"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Media file uploaded successfully",
                    content = @Content(schema = @Schema(implementation = ProgressMediaResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid file or parameters",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "413", description = "File too large",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "415", description = "Unsupported file type",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "File upload error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<ProgressMediaResponseDTO> uploadMedia(
            @Parameter(description = "File to upload", required = true,
                    content = @Content(mediaType = MediaType.MULTIPART_FORM_DATA_VALUE))
            MultipartFile file,
            @Parameter(description = "Related workout ID (optional)", example = "1")
            Long workoutId) throws IOException;

    @Operation(
            summary = "Download media file",
            description = "Download media file by ID as binary data"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "File downloaded successfully",
                    content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE)),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Media file not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "File download error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<Resource> downloadMedia(
            @Parameter(description = "Media file ID", required = true, example = "1")
            Long id);

    @Operation(
            summary = "Delete media file",
            description = "Delete media file by ID"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Media file deleted successfully"),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Media file not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "File deletion error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<Void> deleteMedia(
            @Parameter(description = "Media file ID", required = true, example = "1")
            Long id);
}