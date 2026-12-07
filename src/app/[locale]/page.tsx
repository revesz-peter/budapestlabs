import { setRequestLocale } from "next-intl/server";
import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Services } from "@/components/landing/services";
import { AiIntegration } from "@/components/landing/ai-integration";
// import { Building } from "@/components/landing/building";
import { Team } from "@/components/landing/team";
import { Contact } from "@/components/landing/contact";
import { Footer } from "@/components/landing/footer";

// JSON inside <script>: escape "<" so no text can ever close the tag early
const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

async function JsonLd({ locale }: { locale: string }) {
  const messages = (await import(`@/messages/${locale}.json`)).default;

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Budapest Labs",
    url: "https://budapestlabs.com",
    email: "hello@budapestlabs.com",
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@budapestlabs.com",
      contactType: "customer service",
      availableLanguage: ["Hungarian", "English", "German"],
    },
    description: messages.footer.description,
    areaServed: ["HU", "DE", "AT", "CH"],
    serviceType: [
      "Custom Software Development",
      "AI Integration",
      "Business Process Automation",
      "Web Development",
      "AI Training",
    ],
  };

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Budapest Labs",
    url: "https://budapestlabs.com",
    email: "hello@budapestlabs.com",
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@budapestlabs.com",
      contactType: "customer service",
      availableLanguage: ["Hungarian", "English", "German"],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Budapest",
      addressCountry: "HU",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(localBusiness) }}
      />
    </>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main id="main">
      <JsonLd locale={locale} />
      <Navbar />
      <Hero />
      <Services />
      <AiIntegration />
      {/* <Process /> hidden for now; component kept in components/landing/process.tsx */}
      {/* <Projects /> hidden for now; component kept in components/landing/projects.tsx */}
      {/* <Building /> hidden for now; component kept in components/landing/building.tsx */}
      <Team />
      <Contact />
      <Footer />
    </main>
  );
}
