/**
 * @fileoverview Next.js HTTP Headers Configuration Module
 *
 * This module manages the HTTP response headers for the Genuin Web Application,
 * implementing security best practices for different environments (local, QA, production).
 *
 * The headers defined here help protect against common web vulnerabilities including:
 * - Cross-Site Scripting (XSS)
 * - Clickjacking
 * - MIME-type confusion attacks
 * - Cross-Site Request Forgery (CSRF)
 * - Information disclosure
 * - Mixed content issues
 *
 * @module headers
 * @requires process.env - Environment variables
 */

// Environment detection
const ENV = process.env.NEXT_PUBLIC_CURRENT_ENV || 'local';
const isDev = ENV === 'local';
const isProd = ENV === 'prod';

/**
 * Environment-specific host configurations
 *
 * These host URLs are used in header definitions to ensure proper connectivity
 * between the application and various services in different environments.
 * Using environment variables allows for flexibility in deployment configurations.
 *
 * @type {Object} HOSTS - Collection of environment-specific endpoints
 */
const HOSTS = {
	/**
	 * API server endpoint - Uses environment variable if set,
	 * otherwise falls back to environment-specific defaults
	 */
	api: 'https://*.begenuin.com',

	websocket: 'wss://*.begenuin.com',
	// websocket: process.env.NEXT_PUBLIC_API_URL.replace('https://', 'wss://'),
	/**
	 * Rudderstack analytics endpoint - Used for user event tracking
	 */
	rudder:
		process.env.NEXT_PUBLIC_RUDDERSTACK_URL ||
		(isProd ? 'https://rudderstack.begenuin.com' : 'https://rudderstack.qa.begenuin.com'),

	/**
	 * Media server endpoint - Used for serving user-generated content
	 */
	media: 'https://*.begenuin.com',

	/**
	 * Amazon S3 bucket endpoints - Used for media storage
	 * Production uses us-east-1 region while QA uses us-west-2
	 */
	s3Media: isProd
		? 'https://genuin-media.s3.us-east-1.amazonaws.com'
		: 'https://genuin-qa-media.s3.us-west-2.amazonaws.com',

	s3MediaAlternate: isProd
		? 'https://genuin-media.s3.amazonaws.com'
		: 'https://genuin-qa-media.s3.amazonaws.com',

	dsS3Media: [
		'https://ds-dataset-rvc.s3.us-west-2.amazonaws.com',
		'https://ds-dataset-rvc.s3.amazonaws.com',
	],
	oracleS3Media: isProd
		? // TODO: Need to change for the Production when available
		  [
				'https://idj6whi5pua9.compat.objectstorage.us-sanjose-1.oraclecloud.com/',
				'https://idj6whi5pua9.compat.objectstorage.us-ashburn-1.oraclecloud.com',
		  ]
		: [
				'https://idj6whi5pua9.compat.objectstorage.us-sanjose-1.oraclecloud.com/',
				'https://idj6whi5pua9.compat.objectstorage.us-ashburn-1.oraclecloud.com',
		  ],
	/* Dropbox endpoints - Used for media selection */
	dropbox: 'https://dl.dropboxusercontent.com',

	/**
	 * DS API endpoints - Used for agents
	 */
	dsAPI: 'https://ds.internal.begenuin.com',
	/**
	 * Shopify endpoint
	 */
	shopify: 'https://*.shopify.com',
	shopifyApp: 'https://*.myshopify.com',
	novu: 'https://nu.begenuin.com',
	cloudfront: 'https://d35ktfeo8ee147.cloudfront.net',
	sentry: 'https://sentry.begenuin.com',
	ssai: isProd
		? 'https://5815062334624ad3879ad30b8c92b7d7.mediatailor.us-east-1.amazonaws.com'
		: 'https://9ec5df27fc5b48c3abc1fde4c81a87d5.mediatailor.us-west-2.amazonaws.com',
	bunnyCDN: isProd ? 'https://vz-8bbc7bbf-a1e.b-cdn.net' : 'https://vz-eee5e913-a30.b-cdn.net',
	fonts: ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'],
};

/**
 * Create a common set of security headers to apply to all routes
 *
 * @returns {Array} Array of header objects
 */
function getCommonSecurityHeaders() {
	return [
		/**
		 * X-Frame-Options Header
		 */
		{
			key: 'X-Frame-Options',
			value: 'SAMEORIGIN',
		},

		/**
		 * Content-Security-Policy (CSP) Header
		 */
		{
			key: 'Content-Security-Policy',
			value: [
				// default
				"default-src 'self' https:",

				// scripts: self + CDNs + (dev-only HMR/eval)
				[
					"script-src 'self'",
					'https://cdn.rudderlabs.com',
					'https://cdn.jsdelivr.net',
					'https://*.begenuin.com',
					'https://*.qa.begenuin.com',
					'https://*.vercel-insights.com',
					'https://cdn.lrkt-in.com',
					'https://editor.unlayer.com',
					'https://cdn.shopify.com',
					'https://cdn.lgrckt-in.com',
					'https://*.stripe.com',
					'https://apis.google.com',
					'https://accounts.google.com',
					'https://www.dropbox.com',
					'https://unpkg.com',
					HOSTS.s3Media,
					...(isDev
						? [
								"'unsafe-inline'",
								"'unsafe-eval'",
								'http://localhost:*',
								'ws://localhost:*',
						  ]
						: ["'unsafe-inline'", "'unsafe-eval'"]),
				].join(' '),

				// styles: self + inline + dev HMR
				[
					"style-src 'self' 'unsafe-inline'",
					HOSTS.s3Media,
					HOSTS.media,
					...HOSTS.fonts,
					'https://cdn.jsdelivr.net',
					...(isDev ? ['http://localhost:*', 'ws://localhost:*'] : []),
				].join(' '),

				// images
				[
					"img-src 'self' data: blob:",
					HOSTS.media,
					HOSTS.bunnyCDN,
					HOSTS.cloudfront,
					HOSTS.s3Media,
					HOSTS.s3MediaAlternate,
					...HOSTS.oracleS3Media,
					// https://purecatamphetamine.github.io : For country flags
					'https://purecatamphetamine.github.io',
					...HOSTS.dsS3Media,
					'https://api.begenuin.com',
				].join(' '),

				// media (video/audio)
				`media-src 'self' data: blob: ${HOSTS.media} ${HOSTS.ssai} ${HOSTS.bunnyCDN} ${HOSTS.cloudfront} ${HOSTS.dropbox}`,

				`font-src 'self' data: blob: ${HOSTS.media} ${HOSTS.bunnyCDN} ${HOSTS.fonts.join(
					' ',
				)}`,

				// XHR/fetch/WebSocket
				[
					"connect-src 'self'",
					...(isDev ? ['http://localhost:*', 'ws://localhost:*'] : []),
					'https://api.rudderstack.com',
					'https://*.shopify.com',
					'https://*.myshopify.com',
					'https://*.lrkt-in.com',
					'https://editor.unlayer.com',
					'https://*.begenuin.com',
					'https://*.stripe.com',
					'https://cdn.jsdelivr.net',
					...HOSTS.dsS3Media,
					HOSTS.websocket,
					HOSTS.api,
					HOSTS.rudder,
					HOSTS.media,
					HOSTS.s3Media,
					HOSTS.s3MediaAlternate,
					...HOSTS.oracleS3Media,
					HOSTS.sentry,
					HOSTS.ssai,
					HOSTS.bunnyCDN,
					HOSTS.dsAPI,
					HOSTS.novu,
					'wss://ws.novu.co',
					// Self is sufficient for NextAuth endpoints since they're on the same origin
				].join(' '),

				// web workers
				[
					"worker-src 'self' blob:",
					...(isDev ? ['http://localhost:*', 'ws://localhost:*'] : []),
					'https://cdn.rudderlabs.com',
					'https://cdn.jsdelivr.net',
				].join(' '),

				// forms
				`form-action 'self' ${HOSTS.api}`,

				// framing
				`frame-ancestors 'self' https://*.myshopify.com https://*.shopify.com https://admin.shopify.com https://*.begenuin.com ${
					isDev ? ' http://localhost:*' : ''
				}`,

				// upgrade/block mixed (QA+Prod only)
				...(isDev ? [] : ['upgrade-insecure-requests', 'block-all-mixed-content']),
			].join('; '),
		},

		/**
		 * X-Content-Type-Options Header
		 */
		{ key: 'X-Content-Type-Options', value: 'nosniff' },

		/**
		 * X-XSS-Protection Header
		 */
		{ key: 'X-XSS-Protection', value: '1; mode=block' },

		/**
		 * HTTP Strict Transport Security (HSTS) Header
		 */
		...(!isDev
			? [
					{
						key: 'Strict-Transport-Security',
						value: 'max-age=31536000; includeSubDomains; preload',
					},
			  ]
			: []),

		/**
		 * Referrer-Policy Header
		 */
		{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },

		/**
		 * Permissions-Policy Header
		 */
		{
			key: 'Permissions-Policy',
			value: 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
		},
	];
}

/**
 * Header Configuration Function
 *
 * @function getHeaders
 * @returns {Promise<Array>} Array of header configurations for Next.js
 */
function getHeaders() {
	// Create common headers once
	const commonSecurityHeaders = getCommonSecurityHeaders();

	return [
		// Minimal headers for authentication API endpoints
		{
			source: '/api/auth(.*)',
			headers: [
				// Include a minimal, permissive header for auth endpoints
				{ key: 'Access-Control-Allow-Credentials', value: 'true' },
			],
		},

		// Apply headers to main routes (non-auth API routes)
		{
			source: '/((?!api/auth).*)',
			headers: commonSecurityHeaders,
		},

		// Explicitly add headers for root path (/) which often handles authenticated content
		{
			source: '/',
			headers: commonSecurityHeaders,
		},

		// Explicitly add headers for login page
		{
			source: '/login',
			headers: commonSecurityHeaders,
		},
	];
}

module.exports = getHeaders;
