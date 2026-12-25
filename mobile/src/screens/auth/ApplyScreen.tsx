import React, { useState } from "react";
import { Alert } from "react-native";
import { Button, Field, Page, T } from "../../components/ui";
import { apiFetch } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import type { ScreenProps } from "../../navigation/types";

/** The API's own minimum. */
const MIN_STORY = 20;

export default function ApplyScreen({ navigation }: ScreenProps<"Apply">) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [story, setStory] = useState("");
  const [busy, setBusy] = useState(false);

  const missing = MIN_STORY - story.trim().length;
  const ready = name.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(email.trim()) && missing <= 0;

  const submit = async () => {
    setBusy(true);
    const { error } = await apiFetch("/api/applications", {
      method: "POST",
      body: JSON.stringify({ name: name.trim(), email: email.trim(), story: story.trim() }),
    });
    setBusy(false);
    if (error) {
      haptics.error();
      Alert.alert("Couldn't send your application", error);
      return;
    }
    haptics.success();
    navigation.replace("Applied", { name: name.trim(), email: email.trim() });
  };

  return (
    <Page footer={<Button title="Send application" busy={busy} disabled={!ready} onPress={submit} style={{ flex: 1 }} />}>
      <T kind="title">Tell us about a trip you took alone</T>
      <T tone="muted">We read every application ourselves and answer within 48 hours.</T>
      <Field label="Name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" autoCapitalize="words" />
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
        hint="This is the email you will sign in with."
      />
      <Field
        label="Your story"
        placeholder="Where did you go? What happened that you still think about?"
        value={story}
        onChangeText={setStory}
        multiline
        style={{ minHeight: 180 }}
        hint={story && missing > 0 ? `${missing} more characters` : undefined}
      />
    </Page>
  );
}
