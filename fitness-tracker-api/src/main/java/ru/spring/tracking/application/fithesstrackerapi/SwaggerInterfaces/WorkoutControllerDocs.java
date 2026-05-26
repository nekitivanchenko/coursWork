package ru.spring.tracking.application.fithesstrackerapi.SwaggerInterfaces;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ErrorResponse;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;

import java.util.List;

@Tag(name = "Workouts", description = "Workout management API")
public interface WorkoutControllerDocs {
    
    @Operation(
            summary = "Filter workouts",
            description = "Search workouts with filters and pagination"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Workouts retrieved successfully",
                    content = @Content(schema = @Schema(implementation = Page.class))),
            @ApiResponse(responseCode = "400", description = "Invalid filter parameters",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<Page<WorkoutResponseDTO>> getWorkoutsWithFilters(
            @Valid @RequestBody WorkoutCriteriaDTO criteria,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable);

    @Operation(
            summary = "Get user workouts",
            description = "Retrieve all workouts for current user"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Workouts retrieved successfully",
                    content = @Content(schema = @Schema(implementation = WorkoutResponseDTO[].class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<List<WorkoutResponseDTO>> getUserWorkouts();

    @Operation(
            summary = "Get workout by ID",
            description = "Retrieve specific workout information"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Workout found",
                    content = @Content(schema = @Schema(implementation = WorkoutResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Workout not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<WorkoutResponseDTO> getWorkoutById(
            @Parameter(description = "Workout ID", required = true, example = "1")
            Long id);

    @Operation(
            summary = "Create workout",
            description = "Create new workout"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Workout created successfully",
                    content = @Content(schema = @Schema(implementation = WorkoutResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid workout data",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<WorkoutResponseDTO> createWorkout(
            @Parameter(description = "Workout data", required = true)
            @Valid WorkoutRequestDTO request);

    @Operation(
            summary = "Update workout",
            description = "Update existing workout information"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Workout updated successfully",
                    content = @Content(schema = @Schema(implementation = WorkoutResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid workout data",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Workout not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Update conflict",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<WorkoutResponseDTO> updateWorkout(
            @Parameter(description = "Workout ID", required = true, example = "1")
            Long id,
            @Parameter(description = "Updated workout data", required = true)
            @Valid WorkoutRequestDTO request);

    @Operation(
            summary = "Delete workout",
            description = "Delete workout by ID"
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Workout deleted successfully"),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Workout not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    ResponseEntity<Void> deleteWorkout(
            @Parameter(description = "Workout ID", required = true, example = "1")
            Long id);
}