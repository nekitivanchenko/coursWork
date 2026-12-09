package ru.spring.tracking.application.fithesstrackerapi.repositoryTest;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.WorkoutRepository;
import ru.spring.tracking.application.fithesstrackerapi.specification.WorkoutSpecification;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = {
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.datasource.url=jdbc:h2:mem:fitness_repo_test;DB_CLOSE_DELAY=-1;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class WorkoutRepositoryTest {

    @Autowired
    private WorkoutRepository workoutRepository;

    @Autowired
    private UserRepository userRepository;

    private MyUser createUser(String username, String email) {
        return userRepository.save(MyUser.builder()
                .username(username)
                .email(email)
                .password("$2a$4$testhash")
                .build());
    }

    private Workout saveWorkout(MyUser user, WorkoutType type, int duration, int calories) {
        return workoutRepository.save(Workout.builder()
                .user(user)
                .type(type)
                .durationMinutes(duration)
                .caloriesBurned(calories)
                .build());
    }

    @Test
    @DisplayName("findByUserId returns only workouts of the given user")
    void findByUserId_returnsOnlyThatUsersWorkouts() {
        MyUser alice = createUser("alice", "alice@example.com");
        MyUser bob = createUser("bob", "bob@example.com");
        saveWorkout(alice, WorkoutType.CARDIO, 30, 250);
        saveWorkout(alice, WorkoutType.YOGA, 20, 100);
        saveWorkout(bob, WorkoutType.STRENGTH, 45, 400);

        List<Workout> aliceWorkouts = workoutRepository.findByUserId(alice.getId());

        assertEquals(2, aliceWorkouts.size());
        assertTrue(aliceWorkouts.stream().allMatch(w -> w.getUser().getId().equals(alice.getId())));
    }

    @Test
    @DisplayName("findAll with a specification filters by workout type")
    void findAll_withSpecification_filtersByType() {
        MyUser user = createUser("filter_user", "filter@example.com");
        saveWorkout(user, WorkoutType.CARDIO, 30, 250);
        saveWorkout(user, WorkoutType.CARDIO, 45, 300);
        saveWorkout(user, WorkoutType.STRENGTH, 60, 500);

        Specification<Workout> spec = Specification
                .where(WorkoutSpecification.hasUserId(user.getId()))
                .and(WorkoutSpecification.hasType(WorkoutType.CARDIO));

        List<Workout> found = workoutRepository
                .findAll(spec, PageRequest.of(0, 100))
                .getContent();

        assertEquals(2, found.size());
        assertTrue(found.stream().allMatch(w -> w.getType() == WorkoutType.CARDIO));
    }

    @Test
    @DisplayName("The duration specification selects records within the given range")
    void findAll_withDurationRange_filtersCorrectly() {
        MyUser user = createUser("range_user", "range@example.com");
        saveWorkout(user, WorkoutType.RUNNING, 15, 150);
        saveWorkout(user, WorkoutType.RUNNING, 40, 350);
        saveWorkout(user, WorkoutType.RUNNING, 90, 700);

        Specification<Workout> spec = Specification
                .where(WorkoutSpecification.hasUserId(user.getId()))
                .and(WorkoutSpecification.hasMinDuration(30))
                .and(WorkoutSpecification.hasMaxDuration(60));

        List<Workout> found = workoutRepository
                .findAll(spec, PageRequest.of(0, 100))
                .getContent();

        assertEquals(1, found.size());
        assertEquals(40, found.get(0).getDurationMinutes());
    }

    @Test
    @DisplayName("Paged results return the correct page number and size")
    void findAll_withPageable_returnsPagedResult() {
        MyUser user = createUser("page_user", "page@example.com");
        for (int i = 1; i <= 5; i++) {
            saveWorkout(user, WorkoutType.CARDIO, 10 * i, 100 * i);
        }
        Pageable pageable = PageRequest.of(1, 2, Sort.by("durationMinutes").ascending());

        Page<Workout> page = workoutRepository.findAll(
                WorkoutSpecification.hasUserId(user.getId()), pageable);

        assertEquals(5, page.getTotalElements());
        assertEquals(3, page.getTotalPages());
        assertEquals(2, page.getContent().size());
        assertEquals(30, page.getContent().get(0).getDurationMinutes());
    }

    @Test
    @DisplayName("A saved workout receives an id and a user reference")
    void save_assignsIdAndUser() {
        MyUser user = createUser("save_user", "save@example.com");

        Workout saved = saveWorkout(user, WorkoutType.SWIMMING, 25, 220);

        assertNotNull(saved.getId());
        assertNotNull(saved.getCreatedAt());
        assertEquals(user.getId(), saved.getUser().getId());
        assertEquals(1, workoutRepository.count());
    }

    @Test
    @DisplayName("Deleting a workout removes it from the database")
    void delete_removesWorkout() {
        MyUser user = createUser("delete_user", "delete@example.com");
        Workout workout = saveWorkout(user, WorkoutType.WALKING, 50, 180);

        workoutRepository.delete(workout);

        assertEquals(0, workoutRepository.count());
        assertTrue(workoutRepository.findById(workout.getId()).isEmpty());
    }
}
