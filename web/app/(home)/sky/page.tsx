import { permanentRedirect } from "next/navigation";

/** "My sky" became "My passport"; old links keep working. */
export default function SkyPage() {
  permanentRedirect("/passport");
}
