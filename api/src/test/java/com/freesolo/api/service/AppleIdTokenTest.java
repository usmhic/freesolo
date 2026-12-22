package com.freesolo.api.service;

import com.freesolo.api.exception.ApiException;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Reading the claims of the ID token Apple returns from its token endpoint. */
class AppleIdTokenTest {

    private static final String CLIENT_ID = "app.freesolo.example";

    private static String token(String claimsJson) {
        Base64.Encoder enc = Base64.getUrlEncoder().withoutPadding();
        return enc.encodeToString("{\"alg\":\"RS256\"}".getBytes(StandardCharsets.UTF_8)) + "."
                + enc.encodeToString(claimsJson.getBytes(StandardCharsets.UTF_8)) + ".signature";
    }

    private static long inAnHour() {
        return Instant.now().plusSeconds(3600).getEpochSecond();
    }

    @Test
    void readsTheSubjectAndEmail() {
        String idToken = token("""
                {"iss":"https://appleid.apple.com","aud":"%s","exp":%d,"sub":"001.abc","email":"traveler@example.test"}
                """.formatted(CLIENT_ID, inAnHour()));

        var info = AuthService.appleUserFromIdToken(idToken, CLIENT_ID);

        assertThat(info.id()).isEqualTo("001.abc");
        assertThat(info.email()).isEqualTo("traveler@example.test");
        assertThat(info.name()).isEqualTo("traveler");
    }

    @Test
    void rejectsATokenForAnotherApp() {
        String idToken = token("""
                {"iss":"https://appleid.apple.com","aud":"other.app","exp":%d,"sub":"1","email":"a@example.test"}
                """.formatted(inAnHour()));

        assertThatThrownBy(() -> AuthService.appleUserFromIdToken(idToken, CLIENT_ID))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void rejectsAnExpiredTokenOrAnotherIssuer() {
        String expired = token("""
                {"iss":"https://appleid.apple.com","aud":"%s","exp":1,"sub":"1","email":"a@example.test"}
                """.formatted(CLIENT_ID));
        String otherIssuer = token("""
                {"iss":"https://example.test","aud":"%s","exp":%d,"sub":"1","email":"a@example.test"}
                """.formatted(CLIENT_ID, inAnHour()));

        assertThatThrownBy(() -> AuthService.appleUserFromIdToken(expired, CLIENT_ID)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> AuthService.appleUserFromIdToken(otherIssuer, CLIENT_ID)).isInstanceOf(ApiException.class);
    }

    @Test
    void rejectsGarbage() {
        assertThatThrownBy(() -> AuthService.appleUserFromIdToken("not-a-token", CLIENT_ID)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> AuthService.appleUserFromIdToken("a.%%%.c", CLIENT_ID)).isInstanceOf(ApiException.class);
    }
}
