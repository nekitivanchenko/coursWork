package ru.spring.tracking.application.fithesstrackerapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<MyUser, Long> {
    Optional<MyUser> findByUsername(String username);
    Optional<MyUser> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}