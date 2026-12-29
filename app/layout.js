import ClientLayoutWrapper from '../components/ClientLayoutWrapper';
import '../styles/global.css';

export const metadata = {
  title: 'Ephraim Becker — Citizen of Ares City',
  description: "Ephraim Becker's personal portfolio website redesign in the Ares City OS theme.",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/favicon.png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/favicon.png" />
      </head>
      <body>
        <ClientLayoutWrapper>
          {children}
        </ClientLayoutWrapper>
      </body>
    </html>
  );
}

