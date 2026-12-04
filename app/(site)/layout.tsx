import { Header } from "@/frontend/components/site/Header";
import { Footer } from "@/frontend/components/site/Footer";
import { SmoothScroll } from "@/frontend/components/site/SmoothScroll";
import { getHomepage, getSettings } from "@/backend/lib/data";
import { todayInJakarta, whatsappLink } from "@/backend/lib/po";
import { OrderDrawer } from "@/frontend/components/site/order/OrderDrawer";
import { siteUrl } from "@/backend/lib/site";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [s, home] = await Promise.all([getSettings(), getHomepage()]);
  const wa = whatsappLink(s.whatsappNumber, "Halo Indra Cake, saya ingin bertanya tentang pre-order.");
  const display = "+" + s.whatsappNumber.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4");
  const localBusiness = {
    "@context": "https://schema.org", "@type": "Bakery", name: s.businessName, url: siteUrl, image: `${siteUrl}/images/lapis-legit-block.jpg`,
    logo: `${siteUrl}${s.logoUrl}`, telephone: "+" + s.whatsappNumber, address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Sidoarjo", addressRegion: "Jawa Timur", addressCountry: "ID" },
    areaServed: ["Sidoarjo", "Surabaya"], sameAs: s.instagramUrl ? [s.instagramUrl] : [], paymentAccepted: "Bank transfer, QRIS",
  };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-cocoa focus:px-4 focus:py-2 focus:text-ivory">Lewati ke konten</a>
      {home.announcementActive && home.announcement && (
        <p className="bg-cocoa px-4 py-2.5 text-center text-xs tracking-wide text-ivory md:text-[0.8125rem]">{home.announcement}</p>
      )}
      <Header waLink={wa} logoUrl={s.logoUrl} />
      <SmoothScroll />
      <main id="main" className="flex-1">{children}</main>
      <Footer description={s.footerDescription} address={s.address} whatsapp={display} waLink={wa} instagramUrl={s.instagramUrl} coverage={s.serviceCoverage} />
      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Pesan via WhatsApp"
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-30 grid size-14 place-items-center rounded-full bg-cocoa text-ivory shadow-[0_8px_24px_-8px_rgba(73,57,45,.6)] transition-colors hover:bg-crust sm:hidden">
        <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>
      </a>
      <OrderDrawer strikePercent={s.strikePercent} whatsappNumber={s.whatsappNumber} window={{ minLeadDays: s.poMinLeadDays, maxLeadDays: s.poMaxLeadDays }}
        recommendedDays={s.poRecommendedDays} today={todayInJakarta()} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c") }} />
    </>
  );
}
