import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TrustBadges from "../components/TrustBadges";
import StoreSeeder from "../components/StoreSeeder";
import BackToTop from "@/components/BackToTop";

export const metadata = {
  title: "TuliNova | Online Painting & Art Supplies Store",
  description:
    "Shop acrylic paints, canvases, sketchbooks, brushes, and studio easels at TuliNova.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("campusconnect_theme");var d=t==="dark";document.documentElement.classList.toggle("dark",d);document.documentElement.setAttribute("data-theme",d?"dark":"light");}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex flex-col min-h-screen bg-white text-gray-900 dark:bg-neutral-950 dark:text-gray-100">
        <StoreSeeder />
        <Navbar />
        <main className="flex-grow p-6 md:p-8">{children}</main>
        <TrustBadges />
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}