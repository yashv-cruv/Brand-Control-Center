import 'next-auth/jwt';

declare module 'next-auth' {
	/**
	 * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
	 */
	interface Session {
		user: User;
	}

	interface User {
		email: string;
		brandId: number;
		isEmailVerified: boolean;
		accessToken: string;
	}
}

declare module 'next-auth/jwt' {
	interface JWT {
		user: {
			brandId: number;
			email: string;
			isEmailVerified: boolean;
			accessToken: string;
		};
	}
}
