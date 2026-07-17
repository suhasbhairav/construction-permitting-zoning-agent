import "./globals.css";

export const metadata = {
  title: "Construction Permitting And Zoning Agent",
  description: "Turn permitting uncertainty into requirements, exceptions, and next actions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
