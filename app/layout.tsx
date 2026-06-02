import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata = {
  title: {
    default: "Rwanda Exams Hub - National Exams & Past Papers",
    template: "%s | Rwanda Exams Hub",
  },
  description:
    "Access Rwanda national exams, past papers, and practice materials for all subjects and levels. Download free PDF exam papers with answers for effective exam preparation.",
  keywords: [
    "Rwanda national exams",
    "Rwanda past papers",
    "Rwanda examination papers",
    "Rwanda O Level exams",
    "Rwanda A Level exams",
    "Rwanda national examination papers",
    "Rwanda exam preparation",
    "Rwanda education",
    "Rwanda secondary school exams",
    "Rwanda primary school exams",
    "past papers Rwanda",
    "exam papers Rwanda",
    "Rwanda REB exams",
    "Rwanda national curriculum",
  ],
  authors: [{ name: "Rwanda Exams Hub" }],
  creator: "Rwanda Exams Hub",
  publisher: "Rwanda Exams Hub",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://rwanda-exams-hub.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://rwanda-exams-hub.com",
    title: "Rwanda Exams Hub - National Exams & Past Papers",
    description:
      "Access Rwanda national exams, past papers, and practice materials for all subjects and levels. Download free PDF exam papers with answers.",
    siteName: "Rwanda Exams Hub",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Rwanda Exams Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rwanda Exams Hub - National Exams & Past Papers",
    description:
      "Access Rwanda national exams, past papers, and practice materials for all subjects and levels.",
    images: ["/og-image.png"],
    creator: "@RwandaExamsHub",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-gray-50 text-gray-900 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
