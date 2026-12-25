import { useNavigation } from "@react-navigation/native";
import React, { useLayoutEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Icon, type IconName } from "../../components/Icon";
import { LoadFailed, Loading, Message, Refresh, T, Touch } from "../../components/ui";
import { useAlerts } from "../../context/AlertsContext";
import { timeAgo } from "../../lib/listing";
import type { Alert } from "../../lib/types";
import { Spacing, useUi } from "../../theme";

const ICON: Record<string, IconName> = {
  admin_message: "megaphone",
  application_reviewed: "verified",
  booking_confirmed: "done",
  booking_new: "group",
  business_status: "venue",
  experience_completed: "flag",
  experience_status: "alert",
  group_message: "chat",
  join_approved: "done",
  join_declined: "trip",
  join_request: "hand",
};

export default function AlertsScreen({ navigation: header }: any) {
  const navigation = useNavigation();
  const { colors } = useUi();
  const { alerts, error, unread, reload, markRead, markAllRead } = useAlerts();
  const [refreshing, setRefreshing] = useState(false);

  useLayoutEffect(() => {
    header.setOptions({
      headerRight: unread > 0
        ? () => (
            <Touch hitSlop={8} onPress={() => void markAllRead()} style={{ minHeight: 36, justifyContent: "center", paddingHorizontal: 8, borderRadius: 18 }}>
              <T tone="accent" style={{ fontWeight: "600" }}>Mark all read</T>
            </Touch>
          )
        : undefined,
    });
  }, [header, unread, markAllRead]);

  const open = (alert: Alert) => {
    if (!alert.read) void markRead(alert.id);
    let experienceId: string | undefined;
    try {
      experienceId = alert.data ? JSON.parse(alert.data).experienceId : undefined;
    } catch {
      // Older alerts have no details; there is nowhere to go.
    }
    if (alert.type === "business_status") navigation.navigate("VenueDashboard");
    else if (!experienceId) return;
    else if (alert.type === "group_message") navigation.navigate("GroupChat", { experienceId });
    else if (alert.type === "join_request") navigation.navigate("HostRequests", { experienceId });
    else navigation.navigate("Listing", { experienceId });
  };

  if (!alerts) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;

  return (
    <FlatList
      data={alerts}
      keyExtractor={(a) => a.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ flexGrow: 1, paddingBottom: Spacing.md }}
      refreshControl={
        <Refresh
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await reload();
            setRefreshing(false);
          }}
        />
      }
      ItemSeparatorComponent={() => <View style={[styles.line, { backgroundColor: colors.line }]} />}
      ListEmptyComponent={<Message icon="bell" title="All quiet" body="Requests, confirmations and group messages show up here." />}
      renderItem={({ item }) => (
        <Touch
          accessibilityLabel={`${item.read ? "" : "Unread. "}${item.title}. ${item.body}. ${timeAgo(item.createdAt)}`}
          onPress={() => open(item)}
          style={styles.row}
        >
          <View style={[styles.icon, { backgroundColor: item.read ? colors.raised : colors.accentSoft }]}>
            <Icon name={ICON[item.type] ?? "bell"} size={20} color={item.read ? colors.muted : colors.accent} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "baseline" }}>
              <T kind={item.read ? "body" : "strong"} style={{ flex: 1 }}>{item.title}</T>
              <T kind="small" tone="muted">{timeAgo(item.createdAt)}</T>
            </View>
            <T kind="small" tone="muted">{item.body}</T>
          </View>
        </Touch>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 14, paddingHorizontal: Spacing.md, paddingVertical: 14 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  line: { height: StyleSheet.hairlineWidth, marginLeft: 70 },
});
