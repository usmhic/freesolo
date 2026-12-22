package com.freesolo.api.service;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.freesolo.api.config.AppProperties;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;

import static org.assertj.core.api.Assertions.assertThat;

/** Without a Resend key, emails are logged instead of sent, so local sign-in works. */
class EmailServiceTest {

    private final ListAppender<ILoggingEvent> logs = new ListAppender<>();
    private final Logger logger = (Logger) LoggerFactory.getLogger(EmailService.class);

    @BeforeEach
    void captureLogs() {
        logs.start();
        logger.addAppender(logs);
    }

    @AfterEach
    void releaseLogs() {
        logger.detachAppender(logs);
    }

    @Test
    void logsTheSignInCodeWhenResendIsNotConfigured() {
        AppProperties props = new AppProperties();
        props.getResend().setApiKey("");

        new EmailService(props).sendOtpCode("traveler@example.test", "123456");

        assertThat(logs.list)
                .singleElement()
                .satisfies(event -> {
                    assertThat(event.getFormattedMessage()).contains("RESEND_API_KEY is empty");
                    assertThat(event.getFormattedMessage()).contains("traveler@example.test");
                    assertThat(event.getFormattedMessage()).contains("123456");
                });
    }
}
