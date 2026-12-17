import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

export default function ThemeHead({ nonce }: { nonce?: string }) {
  return (
    <script
      nonce={nonce}
      dangerouslySetInnerHTML={{
        __html: THEME_INIT_SCRIPT,
      }}
    />
  );
}
