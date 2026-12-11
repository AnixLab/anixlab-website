// app/page.js
import { CardButton } from "@/components/ui/Button";
import { Paragraph } from "@/components/ui/Paragraph";
import Section, { CardSection } from "@/components/ui/Section";
import { getURLPreview } from "@/utils/getURLPreview";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";
import { cacheLife } from "next/cache";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Anix Lab - Explore Tools, Anime, Games, and More",
  description:
    "Anix Lab (formerly Anix7) is your all-in-one digital hub for smart tools, anime content, wallpapers, and mini games. Explore, create, and enjoy in one place.",
  path: "/",
});

export default async function Home() {
  'use cache'
  cacheLife('hours');

  const urls = [ECOSYSTEM_URLS.toolkit, ECOSYSTEM_URLS.pic];

  // getURLPreview is cached via fetch { next: { revalidate: 3600 } } so
  // upstream failures degrade to static fallback cards without blocking SSR.
  const drops = await Promise.all(urls.map(getURLPreview));

  return (
    <>
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-center">
        Welcome to Anix Lab
      </h1>

      <Paragraph className="mb-6 sm:w-5/6 mx-auto">
        Welcome to <strong>Anix Lab</strong> (formerly Anix7) — your ultimate digital playground
        where creativity meets utility. Whether you&apos;re looking to shorten URLs, generate QR
        codes,
        {/* explore anime content,  */}
        or enjoy interactive mini games, we&apos;ve got something for everyone. Dive into a seamless
        experience of tools, visuals, and entertainment — all in one place. Explore, create, and
        enjoy — because at Anix Lab, there&apos;s always something new waiting for you.
      </Paragraph>

      {drops.length > 0 && (
        <Section title="Explore & Create with Anix Lab">
          <CardSection className="md:grid-cols-2">
            {drops.map(({ data }, index) => (
              <CardButton
                key={index}
                className="snap-start flex-col [&>div]:text-center!"
                href={data.url}
                title={data.title ?? "Untitled"}
                description={data.description ?? "No description available"}
                image={data.image?.url ?? data.logo?.url ?? "/assets/logo.png"}
                imageClassName="w-full max-w-96 aspect-1200/630"
                imageWidth={1200}
                imageHeight={630}
              />
            ))}
          </CardSection>
        </Section>
      )}
    </>
  );
}
