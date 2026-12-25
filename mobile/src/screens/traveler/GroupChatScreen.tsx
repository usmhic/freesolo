import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, AppState, FlatList, StyleSheet, TextInput, View } from "react-native";
import { AboveKeyboard, Avatar, BottomBar, IconButton, LoadFailed, Loading, Message as Empty, T } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { formatTime } from "../../lib/listing";
import type { Message } from "../../lib/types";
import type { ScreenProps } from "../../navigation/types";
import { Brand, Radius, Spacing, useUi } from "../../theme";

const POLL_MS = 5000;

export default function GroupChatScreen({ navigation, route }: ScreenProps<"GroupChat">) {
  const { experienceId, title } = route.params;
  const { user } = useAuth();
  const { colors } = useUi();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const cursor = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useLayoutEffect(() => {
    if (title) navigation.setOptions({ title });
  }, [navigation, title]);

  // The API repeats a short overlap behind the cursor, so merge by id.
  const merge = useCallback((incoming: Message[]) => {
    if (incoming.length === 0) return;
    setMessages((prev) => {
      const byId = new Map(prev.map((m) => [m.id, m]));
      for (const m of incoming) byId.set(m.id, m);
      const next = [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      cursor.current = next[next.length - 1].createdAt;
      return next;
    });
  }, []);

  const poll = useCallback(async () => {
    const after = cursor.current ? `?after=${encodeURIComponent(cursor.current)}` : "";
    const { data, error: failed, status } = await apiFetch<Message[]>(`/api/experiences/${experienceId}/chat${after}`);
    // No place in the group: stop asking every few seconds.
    if (status === 403 && timer.current) clearInterval(timer.current);
    setError(failed);
    if (Array.isArray(data)) merge(data);
    setLoading(false);
  }, [experienceId, merge]);

  useEffect(() => {
    void poll();
    timer.current = setInterval(() => {
      if (AppState.currentState === "active") void poll();
    }, POLL_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [poll]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const { data, error: failed } = await apiFetch<Message>(`/api/experiences/${experienceId}/chat`, {
      method: "POST",
      body: JSON.stringify({ body }),
    });
    setSending(false);
    if (failed || !data) {
      haptics.error();
      setError(failed ?? "Couldn't send");
      return;
    }
    setError(null);
    setDraft("");
    merge([data]);
  };

  // Newest first in an inverted list: it opens at the end and stays there as messages arrive.
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);

  if (loading) return <Loading />;
  if (error && messages.length === 0) return <LoadFailed error={error} onRetry={poll} />;

  return (
    <AboveKeyboard>
      {messages.length === 0 ? (
        <Empty icon="chat" title="Say hello" body="Meeting points, plans, who brings the snacks: it all starts here." />
      ) : (
        <FlatList
          inverted
          data={newestFirst}
          keyExtractor={(m) => m.id}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: Spacing.md, gap: 4 }}
          renderItem={({ item, index }) => {
            const mine = item.author.id === user?.id;
            const older = newestFirst[index + 1];
            const newer = newestFirst[index - 1];
            const first = older?.author.id !== item.author.id;
            const last = newer?.author.id !== item.author.id;
            return (
              <View style={[styles.row, { justifyContent: mine ? "flex-end" : "flex-start", marginTop: first ? 10 : 0 }]}>
                {mine ? null : (
                  <View style={{ width: 32 }}>{last ? <Avatar name={item.author.name} image={item.author.image} size={32} /> : null}</View>
                )}
                <View style={{ maxWidth: "78%", gap: 3 }}>
                  {first && !mine ? (
                    <T kind="small" tone={item.author.host ? "accent" : "muted"} style={{ marginStart: 4, fontWeight: "600" }}>
                      {item.author.name ?? "Traveler"}{item.author.host ? ", host" : ""}
                    </T>
                  ) : null}
                  <View style={[styles.bubble, { backgroundColor: mine ? Brand.sunset : colors.surface }]}>
                    <T selectable style={mine && { color: Brand.onSunset }}>{item.body}</T>
                  </View>
                  {last ? (
                    <T kind="small" tone="muted" style={{ fontSize: 12, textAlign: mine ? "right" : "left", marginHorizontal: 4 }}>
                      {formatTime(new Date(item.createdAt))}
                    </T>
                  ) : null}
                </View>
              </View>
            );
          }}
        />
      )}
      {error ? <T kind="small" tone="danger" center style={{ paddingBottom: 6 }}>{error}</T> : null}
      <BottomBar>
        <TextInput
          accessibilityLabel="Message"
          placeholder="Message the group"
          placeholderTextColor={colors.muted}
          selectionColor={colors.accent}
          value={draft}
          onChangeText={setDraft}
          multiline
          maxLength={2000}
          style={[styles.input, { backgroundColor: colors.bg, color: colors.ink, borderColor: colors.line }]}
        />
        {sending ? (
          <View style={styles.send}><ActivityIndicator color={colors.accent} /></View>
        ) : (
          <IconButton
            icon="send"
            label="Send"
            color={Brand.onSunset}
            disabled={!draft.trim()}
            onPress={() => void send()}
            style={[styles.send, { backgroundColor: Brand.sunset }]}
          />
        )}
      </BottomBar>
    </AboveKeyboard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  bubble: { borderRadius: Radius.lg, borderCurve: "continuous", paddingHorizontal: 14, paddingVertical: 9 },
  input: {
    flex: 1, minHeight: 44, maxHeight: 130, borderWidth: 1, borderRadius: 22, paddingHorizontal: 16,
    paddingTop: 11, paddingBottom: 11, fontSize: 16,
  },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
