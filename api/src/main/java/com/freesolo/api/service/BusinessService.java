package com.freesolo.api.service;

import com.freesolo.api.dto.business.BusinessDashboardResponse;
import com.freesolo.api.dto.business.BusinessResponse;
import com.freesolo.api.dto.business.CreateBusinessRequest;
import com.freesolo.api.dto.common.PageResponse;
import com.freesolo.api.entity.Business;
import com.freesolo.api.entity.User;
import com.freesolo.api.exception.ApiException;
import com.freesolo.api.repository.BookingRepository;
import com.freesolo.api.repository.BusinessRepository;
import com.freesolo.api.repository.ExperienceRepository;
import com.freesolo.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final ExperienceRepository experienceRepository;
    private final Clock clock;

    public PageResponse<BusinessResponse> list(String city, String type, int page, int limit) {
        String cityParam = city != null && !city.isBlank() ? city : null;
        String typeParam = type != null && !type.isBlank() ? type : null;

        Page<Business> result = businessRepository.findApproved(
                cityParam, typeParam,
                PageRequest.of(page - 1, limit, Sort.by("createdAt").descending()));

        List<BusinessResponse> responses = result.getContent().stream().map(BusinessResponse::from).toList();
        return PageResponse.of(responses, result.getTotalElements(), page, limit);
    }

    public BusinessResponse getById(String id) {
        return BusinessResponse.from(businessRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Business not found")));
    }

    /** Active experiences shown on the dashboard, newest first. */
    static final int DASHBOARD_LISTINGS = 20;
    private static final List<String> BOOKED = List.of("confirmed", "completed");

    /**
     * The owner's view of one venue: this month's revenue, live experiences,
     * travelers served and how full each active experience is. Only the owner
     * and admins may read it.
     */
    public BusinessDashboardResponse dashboard(String userId, boolean admin, String businessId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found"));
        if (!admin && (business.getOwner() == null || !business.getOwner().getId().equals(userId))) {
            throw ApiException.forbidden("Only the owner can see this dashboard");
        }
        LocalDateTime monthStart = LocalDate.now(clock).withDayOfMonth(1).atStartOfDay();
        var stats = new BusinessDashboardResponse.Stats(
                bookingRepository.sumRevenueForBusinessSince(BOOKED, businessId, monthStart),
                experienceRepository.countByStatusAndBusinessId("active", businessId),
                bookingRepository.sumSeatsForBusiness(BOOKED, businessId));
        List<BusinessDashboardResponse.Listing> upcoming = experienceRepository
                .findByBusinessIdPaged(businessId, PageRequest.of(0, DASHBOARD_LISTINGS))
                .stream()
                .filter(e -> "active".equals(e.getStatus()))
                .map(e -> {
                    int filled = (int) bookingRepository.countFilledSeats(e);
                    return new BusinessDashboardResponse.Listing(e.getId(), e.getEmoji(), e.getTitle(), e.getDate(),
                            e.getTime(), filled >= e.getMinSeats() ? "confirmed" : "open", filled, e.getMaxSeats());
                })
                .toList();
        return new BusinessDashboardResponse(BusinessResponse.from(business), stats, upcoming);
    }

    public List<BusinessResponse> getOwnedBy(String userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return businessRepository.findByOwner(user).stream().map(BusinessResponse::from).toList();
    }

    @Transactional
    public BusinessResponse create(String userId, CreateBusinessRequest req) {
        User user = userRepository.findById(userId).orElseThrow();
        if (!"approved".equals(user.getStatus())) {
            throw ApiException.forbidden("Your account must be approved to register a business");
        }

        Business biz = Business.builder()
                .owner(user)
                .name(req.name().trim())
                .type(req.type().trim())
                .address(req.address().trim())
                .city(req.city().trim())
                .country(req.country() != null ? req.country() : "PT")
                .lat(req.lat())
                .lng(req.lng())
                .mapsLink(req.mapsLink())
                .tripadvisor(req.tripadvisor())
                .instagram(req.instagram())
                .website(req.website())
                .description(req.description())
                .coverImage(req.coverImage())
                .build();

        return BusinessResponse.from(businessRepository.save(biz));
    }
}
