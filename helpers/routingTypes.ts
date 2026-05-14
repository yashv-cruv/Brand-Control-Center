/**
 * Type definitions for routing helpers and custom router
 */

import type { NextRouter } from 'next/router';

/**
 * Options for navigation
 */
export interface NavigationOptions {
	shallow?: boolean;
	scroll?: boolean;
	[key: string]: any;
}

/**
 * Breadcrumb item for navigation
 */
export interface BreadcrumbItem {
	label: string;
	path: string;
}

/**
 * Query parameter parser with type-safe methods
 */
export interface QueryParser {
	asString(key: string): string;
	asNumber(key: string): number;
	asBoolean(key: string): boolean;
	asArray(key: string): string[];
	asObject<T = any>(key: string, defaultValue: T): T;
}

/**
 * Custom router hook return type
 */
export interface ICustomRouter {
	// Native router properties
	router: NextRouter;
	pathname: string;
	asPath: string;
	query: Record<string, any>;
	isReady: boolean;

	// Navigation methods
	push: (path: string, options?: NavigationOptions) => Promise<boolean>;
	replace: (path: string, options?: NavigationOptions) => Promise<boolean>;
	reload: () => void;
	back: () => void;
	navigate: (
		pathname: string,
		query?: Record<string, any>,
		options?: NavigationOptions,
	) => Promise<boolean>;

	// Query and path utilities
	getQuery: (key: string, defaultValue?: any) => any;
	getPathWithoutBrandId: () => string;
	getCurrentRouteName: () => string;
	isCurrentRoute: (pattern: string) => boolean;

	// Raw router access for edge cases
	raw: NextRouter;
}

/**
 * Public routes that don't require authentication
 */
export type PublicRoutes = string[];

/**
 * Route section mapping for breadcrumbs
 */
export type RouteSectionLabels = Record<string, string>;

/**
 * Route segment
 */
export type RouteSegment = string;
