package com.freesolo.api.dto.business;

import java.util.List;

/** What a venue owner sees on the mobile business dashboard. */
public record BusinessDashboardResponse(BusinessResponse business, Stats stats, List<Listing> upcoming) {

    /**
     * @param revenue          confirmed and completed bookings created this month, seats × price
     * @param liveExperiences  the venue's active experiences
     * @param travelers        seats on confirmed and completed bookings, all time
     */
    public record Stats(double revenue, long liveExperiences, long travelers) {}

    /** An active experience with how full it is; {@code status} is "confirmed" once it reaches its minimum. */
    public record Listing(String id, String emoji, String title, String date, String time, String status,
                          int filled, int total) {}
}
