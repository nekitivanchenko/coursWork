package ru.spring.tracking.application.fithesstrackerapi.loadTest;

import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.http.HttpProtocolBuilder;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.jsonPath;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

final class FitnessTrackerJourney {

    private FitnessTrackerJourney() {
    }

    static HttpProtocolBuilder httpProtocol(String baseUrl) {
        return http
                .baseUrl(baseUrl)
                .acceptHeader("application/json")
                .contentTypeHeader("application/json");
    }

    static ScenarioBuilder userJourney() {
        return scenario("Fitness Tracker user journey")

                .exec(session -> session
                        .set("suffix", session.userId() + "_" + System.currentTimeMillis()))
                .exec(session -> session
                        .set("username", "load_user_" + session.getString("suffix"))
                        .set("email", "load_" + session.getString("suffix") + "@example.com")
                        .set("password", "loadTest123"))
                .exec(http("POST /users/register")
                        .post("/api/v1/users/register")
                        .body(StringBody("""
                                {"username":"#{username}","email":"#{email}","password":"#{password}"}
                                """))
                        .check(status().is(201)))
                .exec(http("POST /users/auth/sign-in")
                        .post("/api/v1/users/auth/sign-in")
                        .body(StringBody("""
                                {"email":"#{email}","password":"#{password}"}
                                """))
                        .check(status().is(200))
                        .check(jsonPath("$.token").saveAs("token")))
                .pause(1)
                .exec(http("GET /workouts")
                        .get("/api/v1/workouts")
                        .header("Authorization", "Bearer #{token}")
                        .check(status().is(200)))
                .exec(http("POST /workouts")
                        .post("/api/v1/workouts")
                        .header("Authorization", "Bearer #{token}")
                        .body(StringBody("""
                                {"type":"CARDIO","durationMinutes":30,"caloriesBurned":250}
                                """))
                        .check(status().is(201)))
                .exec(http("GET /workouts?type=CARDIO")
                        .get("/api/v1/workouts?type=CARDIO&page=0&size=10")
                        .header("Authorization", "Bearer #{token}")
                        .check(status().is(200)))
                .pause(1)
                .exec(http("GET /media")
                        .get("/api/v1/media")
                        .header("Authorization", "Bearer #{token}")
                        .check(status().is(200)));
    }

    static String setting(String systemProperty, String environmentVariable, String defaultValue) {
        return System.getProperty(systemProperty,
                System.getenv().getOrDefault(environmentVariable, defaultValue));
    }
}
