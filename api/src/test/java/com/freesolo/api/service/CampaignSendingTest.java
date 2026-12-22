package com.freesolo.api.service;

import com.freesolo.api.entity.EmailCampaign;
import com.freesolo.api.entity.User;
import com.freesolo.api.exception.ApiException;
import com.freesolo.api.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/** A campaign goes out once, even when several API instances run the scheduler. */
@ExtendWith(MockitoExtension.class)
class CampaignSendingTest {

    @Mock UserRepository userRepository;
    @Mock BusinessRepository businessRepository;
    @Mock ExperienceRepository experienceRepository;
    @Mock BookingRepository bookingRepository;
    @Mock ReviewRepository reviewRepository;
    @Mock UploadRepository uploadRepository;
    @Mock EventPhotoRepository eventPhotoRepository;
    @Mock EmailCampaignRepository emailCampaignRepository;
    @Mock ApplicationRepository applicationRepository;
    @Mock NotificationService notificationService;
    @Mock EmailService emailService;
    @Mock StorageService storageService;

    @InjectMocks AdminService adminService;

    private EmailCampaign scheduled() {
        return EmailCampaign.builder().id("c1").title("Winter").subject("Snow in Salzburg").body("<p>Hi</p>")
                .segment("all").status("scheduled").scheduledAt(LocalDateTime.now().minusMinutes(1)).build();
    }

    @Test
    void theInstanceThatWinsTheClaimSendsAndMarksItSent() {
        EmailCampaign campaign = scheduled();
        when(emailCampaignRepository.findById("c1")).thenReturn(Optional.of(campaign));
        when(emailCampaignRepository.claimForSending("c1")).thenReturn(1);
        when(userRepository.findByMarketingOptInTrue())
                .thenReturn(List.of(User.builder().email("a@example.test").build(), User.builder().email("b@example.test").build()));

        adminService.sendCampaign("c1");

        verify(emailService, times(2)).sendMarketingCampaign(anyString(), anyString(), anyString(), anyString());
        assertThat(campaign.getStatus()).isEqualTo("sent");
        assertThat(campaign.getRecipientCount()).isEqualTo(2);
        verify(emailCampaignRepository).save(campaign);
    }

    @Test
    void anInstanceThatLosesTheClaimSendsNothing() {
        when(emailCampaignRepository.findById("c1")).thenReturn(Optional.of(scheduled()));
        when(emailCampaignRepository.claimForSending("c1")).thenReturn(0);

        assertThatThrownBy(() -> adminService.sendCampaign("c1")).isInstanceOf(ApiException.class);
        verifyNoInteractions(emailService);
        verify(emailCampaignRepository, never()).save(any());
    }

    @Test
    void theSchedulerSkipsACampaignAnotherInstanceClaimed() {
        when(emailCampaignRepository.findByStatusAndScheduledAtBefore(eq("scheduled"), any()))
                .thenReturn(List.of(scheduled()));
        when(emailCampaignRepository.findById("c1")).thenReturn(Optional.of(scheduled()));
        when(emailCampaignRepository.claimForSending("c1")).thenReturn(0);

        adminService.processDueCampaigns();

        verifyNoInteractions(emailService);
    }

    private static String eq(String value) {
        return org.mockito.ArgumentMatchers.eq(value);
    }
}
