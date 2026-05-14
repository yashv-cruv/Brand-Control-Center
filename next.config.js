/** @type {import('next').NextConfig} */
const { i18n } = require('./next-i18next.config');
const withImages = require('next-images');
const withInterceptStdout = require('next-intercept-stdout');
const { withSentryConfig } = require("@sentry/nextjs");

var hideWarn = [
	'Invalid next.config.js options detected:',
	'The value at .experimental has an unexpected property, images, which is not in the list of allowed properties',
	'https://nextjs.org/docs/messages/invalid-next-config',
	'You have enabled experimental feature (images) in next.config.js.',
	'Experimental features are not covered by semver, and may cause unexpected or broken application behavior. Use at your own risk.',
	'Fast Refresh had to perform a full reload.',
	"Cannot read properties of null (reading 'length')"
];

// Base Next.js configuration
const nextConfig = withImages({
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'media.qa.begenuin.com' },
      { protocol: 'https', hostname: 'media.begenuin.com' },
    ],
    formats: ['image/avif', 'image/webp'],
    disableStaticImages: true,
  },
  reactStrictMode: true,
  swcMinify: true,
  i18n,
  
  /**
   * HTTP Headers Configuration
   *
   * This method applies HTTP security headers defined in headers.js.
   * 
   * @returns {Array} Array of header configurations
   */
  async headers() {
    try {
      // Import and use headers configuration
      const getHeaders = require('./config/headers.js');
      const headers = getHeaders();
      
      // Log headers for debugging (can remove in production)
      console.log('Applying security headers:', JSON.stringify(headers, null, 2));
      
      return headers;
    } catch (error) {
      console.error('Error loading headers:', error);
      return [];
    }
  },

  /**
   * Redirects Configuration
   *
   * Redirects /engage/* routes to /curate
   * 
   * @returns {Array} Array of redirect configurations
   */
  async redirects() {
    return [
      {
        source: '/engage/:path*',
        destination: '/curate',
        permanent: true,
      },
    ];
  },
  
  sassOptions: {
    silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function', 'legacy-js-api'],
  },

  webpack(config, options) {
    return config;
  }
});

// Apply warning filter
const nextConfigWithWarningsFiltered = withInterceptStdout(
  nextConfig,
  (log) => (hideWarn.some((warn) => log.includes(warn)) ? '' : log)
);

// Apply Sentry configuration correctly (as the final step)
const finalConfig = withSentryConfig(
  nextConfigWithWarningsFiltered,
  {
    // Sentry configuration
    org: "genuin",
    project: "bcc-qa",
    sentryUrl: "https://sentry.begenuin.com/",
    silent: !process.env.CI,
    widenClientFileUpload: true,
    reactComponentAnnotation: {
      enabled: true,
    },
    tunnelRoute: "/monitoring",
    hideSourceMaps: true,
    disableLogger: true,
    automaticVercelMonitors: true,
  }
);

// Export the final config
module.exports = finalConfig;