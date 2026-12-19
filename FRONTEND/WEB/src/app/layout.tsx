import { LanguageProvider } from "@/shared/language/language";
import "./globals.css";

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
