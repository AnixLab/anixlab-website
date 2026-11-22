// /app/(userArea)/setting/page.js

import ThemePicker from "@/components/theme/ThemePicker";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Settings",
  description: "Customize the Anix Lab theme, color palette and display preferences.",
  path: "/setting",
  robots: { index: false, follow: true },
});

export default function Setting() {
  return (
    <>
      <ThemePicker />
    </>
  );
}
