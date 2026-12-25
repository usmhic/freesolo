import React, { useCallback } from "react";
import { View } from "react-native";
import { Avatar, LoadFailed, Loading, Message, Page, Pill, Section, Stars, Stat, T } from "../../components/ui";
import { apiFetch, fetchData } from "../../lib/api";
import type { Review, User } from "../../lib/types";
import { useLoad } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";

export default function UserProfileScreen({ route }: ScreenProps<"UserProfile">) {
  const { userId } = route.params;
  const load = useCallback(async () => {
    const [user, reviews] = await Promise.all([
      fetchData<User>(`/api/users/${userId}`),
      apiFetch<Review[]>("/api/reviews", { params: { hostId: userId } }),
    ]);
    return { user, reviews: reviews.data ?? [] };
  }, [userId]);
  const { data, error, reload } = useLoad(load);

  if (!data) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;
  const { user, reviews } = data;
  const since = new Date(user.createdAt).getFullYear();
  const rating = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  return (
    <Page>
      <View style={{ alignItems: "center", gap: 10, paddingVertical: 8 }}>
        <Avatar name={user.name} image={user.image} size={104} />
        <T kind="title" center>{user.name ?? "Traveler"}</T>
        {user.status === "approved" ? <Pill icon="verified" tone="success">Verified member</Pill> : null}
        {user.bio ? <T tone="muted" center>{user.bio}</T> : null}
      </View>
      <Section>
        <View style={{ flexDirection: "row" }}>
          <Stat value={user.countriesVisited} label={user.countriesVisited === 1 ? "Country" : "Countries"} />
          {rating !== null ? <Stat value={rating.toFixed(1)} label="As a host" /> : null}
          {Number.isFinite(since) ? <Stat value={since} label="Member since" /> : null}
        </View>
      </Section>
      {reviews.length > 0 ? (
        <Section title="What travelers say">
          {reviews.map((r) => (
            <View key={r.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Avatar name={r.author?.name} image={r.author?.image} size={32} />
                <T kind="strong" style={{ flex: 1 }}>{r.author?.name ?? "Traveler"}</T>
                <Stars rating={r.rating} />
              </View>
              <T tone="muted">{r.body}</T>
            </View>
          ))}
        </Section>
      ) : (
        <Message icon="trip" title="No reviews yet" body="They appear once travelers rate a trip this person hosted." />
      )}
    </Page>
  );
}
