package ru.spring.tracking.application.fithesstrackerapi.loadTest;

import io.gatling.javaapi.core.Simulation;

import static io.gatling.javaapi.core.CoreDsl.global;
import static io.gatling.javaapi.core.CoreDsl.rampUsers;

public class FitnessTrackerStressSimulation extends Simulation {

    private static final String BASE_URL =
            FitnessTrackerJourney.setting("load.baseUrl", "LOAD_BASE_URL", "http://localhost:8088");
    private static final int USERS = Integer.parseInt(
            FitnessTrackerJourney.setting("load.users", "LOAD_USERS", "3000"));
    private static final int RAMP_SECONDS = Integer.parseInt(
            FitnessTrackerJourney.setting("load.rampSeconds", "LOAD_RAMP_SECONDS", "5"));

    {
        setUp(
                FitnessTrackerJourney.userJourney()
                        .injectOpen(rampUsers(USERS).during(RAMP_SECONDS))
        )
                .protocols(FitnessTrackerJourney.httpProtocol(BASE_URL))
                .assertions(
                        global().successfulRequests().percent().gte(95.0),
                        global().responseTime().percentile(95).lt(2000),
                        global().responseTime().max().lt(5000)
                );
    }
}
