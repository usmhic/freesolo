import * as ImagePicker from "expo-image-picker";

/** Opens the phone's photo picker, which needs no permission: the app only sees the chosen photo. */
export async function pickPhoto(aspect: [number, number]): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect,
    quality: 0.8,
  });
  return result.canceled ? null : result.assets[0].uri;
}
