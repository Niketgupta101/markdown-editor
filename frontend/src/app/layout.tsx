import "@fontsource-variable/inter";
import "@fontsource-variable/inter/wght-italic.css";
import "@fontsource-variable/source-serif-4";
import { Metadata } from "next";
import "src/styles/theme.css";
import "src/styles/base.css";
import RootLayoutClient from "./layout-client";

export const metadata: Metadata = {
  title: "Documents",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <RootLayoutClient>{children}</RootLayoutClient>
      </body>
    </html>
  );
}
