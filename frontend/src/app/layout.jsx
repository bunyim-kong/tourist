import "../styles/main.css";
import Provider from "@/i18n/LanguageProvider";
export default function RootLayout({ children }) {
  return (
    <html lang="km">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Inter:wght@400;500;600;700&family=Koulen&family=Open+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
