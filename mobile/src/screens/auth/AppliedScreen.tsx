import React from "react";
import Celebration from "../../components/Celebration";
import type { ScreenProps } from "../../navigation/types";

export default function AppliedScreen({ navigation, route }: ScreenProps<"Applied">) {
  const { name, email } = route.params;
  return (
    <Celebration
      icon="done"
      title={`Thank you, ${name.split(" ")[0]}`}
      body={`We'll write to ${email} within 48 hours. Once you're in, sign in here with that address.`}
      actions={[{ title: "Done", onPress: () => navigation.popToTop() }]}
    />
  );
}
