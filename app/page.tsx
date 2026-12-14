import { BackgroundSections } from "@/components/home/background-sections";
import { Contact } from "@/components/home/contact-section";
import { PortfolioShowcase } from "@/components/home/hero";
import { SiteHeader } from "@/components/site-header";
import { portfolioContent } from "@/content/portfolio";

const { meta, person, experience } = portfolioContent;
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": meta.url + "#website", name: person.name, url: meta.url },
    {
      "@type": "ProfilePage",
      "@id": meta.url + "#profile",
      url: meta.url,
      isPartOf: { "@id": meta.url + "#website" },
      mainEntity: {
        "@type": "Person",
        "@id": meta.url + "#person",
        name: person.name,
        url: meta.url,
        description: person.description,
        worksFor: experience.filter(({ period }) => period.endsWith("Present"))
          .map(({ company }) => ({ "@type": "Organization", name: company })),
        sameAs: [person.linkedin, person.github]
      }
    }
  ]
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content">
        <PortfolioShowcase />
        <BackgroundSections />
      </main>
      <Contact />
    </>
  );
}
