import { headers } from "next/headers";
import Analytics from "./analytics";
import ThemeHead from "./theme";

export default async function DefaultHead() {
  // Reading request headers opts pages into dynamic rendering so Next can
  // attach the per-request CSP nonce to inline scripts and styles.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      <Analytics nonce={nonce} />
      <ThemeHead nonce={nonce} />
    </>
  );
}
