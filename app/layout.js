import "./globals.css";
import Notifications from "./ui-component/feedback/notifications";

export const metadata = {
  title: "Mero Real Estate Admin",
  description: "Manage real estate listings, leads, and agents.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}<Notifications /></body>
    </html>
  );
}
