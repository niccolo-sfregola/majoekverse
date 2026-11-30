import type { Metadata, Viewport } from "next";
import "./globals.css";
import { oxanium, blowbrush } from "./fonts";
import BottomNav from "./bottomNav";
import TopNav from "./topNav";
import Pianeta from "./pianeta";
import Onboarding from "./onboarding";
import PwaRegister from "./pwaRegister";
import Avvio, { AVVIO_SCRIPT } from "./avvio";
import Cielo from "./cielo";
import { LangProvider } from "./langProvider";
import { TransizioneProvider } from "./transizione";
import { getLang, getDict } from "@/lib/i18n/server";

// generateMetadata (invece di un oggetto fisso) perché la descrizione
// dipende dalla lingua scelta.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getDict();
  return {
    title: "maJoekverse",
    description: t.meta.description,
    applicationName: "maJoekverse",
    appleWebApp: {
      capable: true,
      title: "maJoekverse",
      statusBarStyle: "black-translucent",
    },
  };
}

// viewport-fit: cover serve perché env(safe-area-inset-*) funzioni su iPhone
// (altrimenti la barra in basso finisce sotto la tacca della home).
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#0A0826",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      className={`${oxanium.variable} ${blowbrush.variable} h-full antialiased`}
      // Lo script qui sotto può aggiungere data-avviato prima che React
      // prenda in mano la pagina: va bene così, React non deve lamentarsi.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: AVVIO_SCRIPT }} />
      </head>
      {/* min-h-dvh, NON min-h-full: nell'app installata su iPhone il 100% di
          <html> è più basso dello schermo. Durante il cambio pagina (scheletro
          corto) la pagina diventava più corta dello schermo e iOS spostava in
          alto tutti gli elementi fissi, nav compresa, e li lasciava lì. */}
      <body className="relative flex min-h-dvh flex-col pb-[calc(4.5rem_+_env(safe-area-inset-bottom))] md:pb-0">
        <LangProvider lang={lang}>
          <TransizioneProvider>
            <Cielo />
            <TopNav />
            {children}
            <BottomNav />
            {/* Durante il tuffo il pianeta diventa 7 volte più grande: anche se
                trasparente, allungherebbe la pagina (scroll e rimbalzi sul
                telefono). Questo strato, grande quanto il body, lo ritaglia. */}
            <div className="pointer-events-none absolute inset-0 overflow-clip">
              <Pianeta />
            </div>
            <Onboarding />
            <PwaRegister />
            <Avvio />
          </TransizioneProvider>
        </LangProvider>
      </body>
    </html>
  );
}
