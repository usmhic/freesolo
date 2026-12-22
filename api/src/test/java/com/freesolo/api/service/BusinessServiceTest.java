package com.freesolo.api.service;

import com.freesolo.api.dto.business.BusinessDashboardResponse;
import com.freesolo.api.entity.Business;
import com.freesolo.api.entity.Experience;
import com.freesolo.api.entity.User;
import com.freesolo.api.exception.ApiException;
import com.freesolo.api.repository.BookingRepository;
import com.freesolo.api.repository.BusinessRepository;
import com.freesolo.api.repository.ExperienceRepository;
import com.freesolo.api.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BusinessServiceTest {

    @Mock BusinessRepository businessRepository;
    @Mock UserRepository userRepository;
    @Mock BookingRepository bookingRepository;
    @Mock ExperienceRepository experienceRepository;

    final Clock clock = Clock.fixed(Instant.parse("2026-11-18T10:00:00Z"), ZoneOffset.UTC);

    BusinessService service;
    User owner;
    Business venue;

    @BeforeEach
    void setUp() {
        service = new BusinessService(businessRepository, userRepository, bookingRepository, experienceRepository, clock);
        owner = User.builder().id("owner").name("Rita").status("approved").build();
        venue = Business.builder().id("venue").owner(owner).name("Casa Azul").type("cafe")
                .address("Rua 1").city("Porto").status("approved").build();
    }

    @Test
    void ownerSeesRevenueSeatsAndHowFullEachLiveExperienceIs() {
        Experience full = Experience.builder().id("e1").title("Port tasting").emoji("🍷").date("2026-11-20")
                .time("18:00").minSeats(2).maxSeats(6).status("active").build();
        Experience open = Experience.builder().id("e2").title("Tile workshop").date("2026-11-22")
                .time("10:00").minSeats(4).maxSeats(8).status("active").build();
        Experience paused = Experience.builder().id("e3").title("Old tour").status("paused").build();

        when(businessRepository.findById("venue")).thenReturn(Optional.of(venue));
        when(bookingRepository.sumRevenueForBusinessSince(anyList(), eq("venue"), eq(LocalDateTime.parse("2026-11-01T00:00"))))
                .thenReturn(240.0);
        when(experienceRepository.countByStatusAndBusinessId("active", "venue")).thenReturn(2L);
        when(bookingRepository.sumSeatsForBusiness(anyList(), eq("venue"))).thenReturn(17L);
        when(experienceRepository.findByBusinessIdPaged(eq("venue"), any()))
                .thenReturn(new PageImpl<>(List.of(full, open, paused)));
        when(bookingRepository.countFilledSeats(full)).thenReturn(3L);
        when(bookingRepository.countFilledSeats(open)).thenReturn(1L);

        BusinessDashboardResponse dashboard = service.dashboard("owner", false, "venue");

        assertThat(dashboard.business().name()).isEqualTo("Casa Azul");
        assertThat(dashboard.stats()).isEqualTo(new BusinessDashboardResponse.Stats(240.0, 2, 17));
        assertThat(dashboard.upcoming()).containsExactly(
                new BusinessDashboardResponse.Listing("e1", "🍷", "Port tasting", "2026-11-20", "18:00", "confirmed", 3, 6),
                new BusinessDashboardResponse.Listing("e2", "🌍", "Tile workshop", "2026-11-22", "10:00", "open", 1, 8));
    }

    @Test
    void someoneElseCannotReadTheDashboard() {
        when(businessRepository.findById("venue")).thenReturn(Optional.of(venue));

        assertThatThrownBy(() -> service.dashboard("stranger", false, "venue"))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("owner");
    }

    @Test
    void anUnknownVenueIsNotFound() {
        when(businessRepository.findById("nope")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.dashboard("owner", true, "nope"))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("not found");
    }
}
