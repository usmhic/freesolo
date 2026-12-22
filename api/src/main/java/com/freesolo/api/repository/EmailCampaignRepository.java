package com.freesolo.api.repository;

import com.freesolo.api.entity.EmailCampaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

public interface EmailCampaignRepository extends JpaRepository<EmailCampaign, String> {
    Page<EmailCampaign> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<EmailCampaign> findByStatusAndScheduledAtBefore(String status, LocalDateTime now);

    /** Marks a campaign as sending unless it already is or was sent; returns 1 when this call won. */
    @Modifying
    @Transactional
    @Query("UPDATE EmailCampaign c SET c.status = 'sending' WHERE c.id = :id AND c.status NOT IN ('sending', 'sent')")
    int claimForSending(@Param("id") String id);
}
