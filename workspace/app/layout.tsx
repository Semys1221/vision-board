import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Hercule Workspace",
  description: "L'espace de travail personnel d'Hercule."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}