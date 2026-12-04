import "./globals.css";

export const metadata = {
  title: "Mero Real Estate Admin",
  description: "Manage real estate listings, leads, and agents.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
