import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignalStreet Alerts",
  description: "A dashboard for SignalStreet stock alerts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                if ("serviceWorker" in navigator) {
                  navigator.serviceWorker.getRegistrations()
                    .then(function (registrations) {
                      return Promise.all(registrations.map(function (registration) {
                        return registration.unregister();
                      }));
                    })
                    .catch(function () {});
                }

                if ("caches" in window) {
                  caches.keys()
                    .then(function (cacheNames) {
                      return Promise.all(cacheNames.map(function (cacheName) {
                        return caches.delete(cacheName);
                      }));
                    })
                    .catch(function () {});
                }
              })();
            `,
          }}
        />
        {children}
      </body>
    </html>
  );
}
