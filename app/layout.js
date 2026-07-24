import "./globals.css";
import Navigation from "@/components/Navigation";
import ThemeInit from "@/components/ThemeInit";

export const metadata = {
  title: "Habitline — Habit Tracker",
  description: "Track habits and daily goals, built with real data only.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
        <ThemeInit />
        <div className="flex min-h-screen flex-col">
          <Navigation />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
