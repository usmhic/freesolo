package com.freesolo.api.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpInputMessage;
import org.springframework.http.converter.HttpMessageNotReadableException;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

    @Test
    void anUnreadableBodyIsABadRequestNotAServerError() {
        var ex = new HttpMessageNotReadableException("Cannot map `null` into type `int`", (HttpInputMessage) null);

        var response = new GlobalExceptionHandler().handle(ex);

        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getMessage()).isEqualTo("The request body could not be read");
    }
}
