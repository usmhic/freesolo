package com.freesolo.api.module;

import java.util.List;

/**
 * Stable ownership map for FreeSolo's modular monolith. Modules communicate
 * through in-process services today; the dependency list shows where a future
 * service boundary may be introduced without changing the public API.
 */
public final class ModuleCatalog {
    public static final List<Module> ALL = List.of(
            new Module("identity", DomainSchemas.IDENTITY,
                    "Users, authentication, OAuth accounts, and one-time codes", List.of()),
            new Module("partners", DomainSchemas.PARTNERS,
                    "Host applications and business profiles", List.of("identity")),
            new Module("experiences", DomainSchemas.EXPERIENCES,
                    "Experience and multi-day trip catalog, itineraries, and reviews", List.of("identity", "partners")),
            new Module("bookings", DomainSchemas.BOOKINGS,
                    "Reservations, host-approved join requests, group chat, and lifecycle state",
                    List.of("identity", "experiences", "engagement")),
            new Module("engagement", DomainSchemas.ENGAGEMENT,
                    "Notifications and email campaigns", List.of("identity")),
            new Module("media", DomainSchemas.MEDIA,
                    "Uploads and event photos", List.of("identity", "experiences", "bookings")),
            new Module("planning", DomainSchemas.PLANNING,
                    "Members' saved journey plans: stops, travel mode, and computed routes", List.of("identity")),
            new Module("play", DomainSchemas.PLAY,
                    "City history game: lesson progress, miles (stored as stardust), travel ranks, and unlocked city packs", List.of("identity"))
    );

    private ModuleCatalog() {
    }

    public record Module(String name, String schema, String responsibility, List<String> dependsOn) {
    }
}
