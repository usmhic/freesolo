import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button, Field, Page, T } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { haptics } from "../../lib/haptics";
import type { ScreenProps } from "../../navigation/types";
import { Spacing, useUi } from "../../theme";

const CODE_LENGTH = 6;
type Busy = "send" | "verify" | "google" | "apple" | null;

/** Signing in swaps the whole app over by itself: see AppNavigator. */
export default function SignInScreen({ navigation }: ScreenProps<"SignIn">) {
  const { requestOtp, verifyOtp, signInWithSocial } = useAuth();
  const { colors } = useUi();
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<Busy>(null);

  const run = async (what: Exclude<Busy, null>, title: string, task: () => Promise<{ error: string | null }>) => {
    setBusy(what);
    const { error } = await task();
    setBusy(null);
    if (error) {
      haptics.error();
      Alert.alert(title, error);
    }
    return !error;
  };

  const send = async () => {
    if (await run("send", "Couldn't send the code", () => requestOtp(email.trim()))) {
      setCode("");
      setSent(true);
    }
  };

  const verify = async (value: string) => {
    if (await run("verify", "That code didn't work", () => verifyOtp(email.trim(), value))) haptics.success();
    else setCode("");
  };

  const enterCode = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    // The last digit is the decision; a button would only repeat it.
    if (digits.length === CODE_LENGTH && !busy) void verify(digits);
  };

  if (sent)
    return (
      <Page>
        <T kind="title">Check your email</T>
        <T tone="muted">
          We sent a {CODE_LENGTH}-digit code to {email.trim()}. It works for 5 minutes.
        </T>
        <Field
          label="Code"
          value={code}
          onChangeText={enterCode}
          autoFocus
          editable={busy !== "verify"}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={CODE_LENGTH}
          style={styles.code}
        />
        <Button title="Sign in" busy={busy === "verify"} disabled={code.length !== CODE_LENGTH} onPress={() => verify(code)} />
        <Button title="Use a different email" variant="quiet" onPress={() => setSent(false)} />
      </Page>
    );

  return (
    <Page>
      <T kind="title">Welcome back</T>
      <T tone="muted">No password here: we email you a code.</T>
      <Field
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={() => email.includes("@") && send()}
      />
      <Button title="Email me a code" busy={busy === "send"} disabled={!email.includes("@")} onPress={send} />

      <View style={styles.or}>
        <View style={[styles.line, { backgroundColor: colors.line }]} />
        <T kind="small" tone="muted">or</T>
        <View style={[styles.line, { backgroundColor: colors.line }]} />
      </View>

      <Button
        title="Continue with Apple"
        variant="quiet"
        busy={busy === "apple"}
        disabled={busy !== null}
        onPress={() => run("apple", "Couldn't continue with Apple", () => signInWithSocial("apple"))}
      />
      <Button
        title="Continue with Google"
        variant="quiet"
        busy={busy === "google"}
        disabled={busy !== null}
        onPress={() => run("google", "Couldn't continue with Google", () => signInWithSocial("google"))}
      />
      <T kind="small" tone="accent" center accessibilityRole="link" onPress={() => navigation.replace("Apply")} style={styles.link}>
        Not a member yet? Apply to join
      </T>
    </Page>
  );
}

const styles = StyleSheet.create({
  code: { fontSize: 28, letterSpacing: 10, textAlign: "center", minHeight: 64, fontVariant: ["tabular-nums"] },
  or: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: Spacing.xs },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  link: { paddingVertical: 12, fontWeight: "600" },
});
