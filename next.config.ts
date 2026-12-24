import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Build autonome pour la containerisation (image légère, `node server.js`).
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    // Captures de paiement et preuves envoyées par Server Action : 1 Mo par défaut ne
    // suffit pas pour une capture de téléphone (contrôlée à 5 Mo côté feature).
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default withNextIntl(nextConfig);
