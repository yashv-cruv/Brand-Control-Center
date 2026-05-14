import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { TBrand, TUser } from '@type/common/global';

type TBrandInfo = {
	completed_onboarding_steps: { step: string; timestamp: number }[];
	show_clipit_captions: boolean;
	type: number;
	traffic: string;
};

type TFont = {
	name: string;
	_id: string;
};

type TPermission = {
	create: boolean;
	edit: boolean;
	delete: boolean;
	view: boolean;
	label: string;
	resource: string;
};

type TPermissions = {
	[key: string]: TPermission;
};

type StatesType = {
	user: undefined | TUser;
	brand: undefined | TBrand;
	isMobile: undefined | boolean;
	isVisitorAdded: boolean;
	deviceId: string | null;
	fonts: TFont[];
	brandInfo: TBrandInfo;
	permissions: TPermissions;
	role: undefined | string;
};

type ActionType = {
	setUser: (user?: TUser) => void;
	setBrand: (brand?: TBrand) => void;
	setIsMobile: (mobile: undefined | boolean) => void;
	setIsVisitorAdded: (added: boolean) => void;
	setDeviceId: (id: string) => void;
	updateBrandInfoGlobally: ({
		updatedBrandName,
		updatedProfileImage,
		termsDetail,
	}: {
		updatedBrandName?: string;
		updatedProfileImage?: string;
		termsDetail?: null | { [key: string]: string };
	}) => void;
	setBrandInfo: (arg: TBrandInfo) => void;
	setPermissions: (arg: TPermissions, role: string) => void;
	setFonts: (fonts: TFont[]) => void;
	reset: () => void;
};

const initialStates: StatesType = {
	user: undefined,
	brand: undefined,
	isMobile: undefined,
	isVisitorAdded: false,
	deviceId: null,
	fonts: [],
	brandInfo: {} as TBrandInfo,
	permissions: {},
	role: undefined,
};

export const useOptionsStore = create(
	persist<StatesType & ActionType>(
		(set) => {
			return {
				...initialStates,
				setUser(user) {
					set({ user });
				},
				setBrand(brand = undefined) {
					if (!brand || Object.keys(brand)?.length === 0) {
						set({ brand: undefined });
						return;
					}
					const sanitizedBrand: any = { ...brand };

					if (sanitizedBrand && Object.keys(sanitizedBrand).length > 0) {
						delete sanitizedBrand?.brand_type;
						delete sanitizedBrand?.permissions;
						delete sanitizedBrand?.integrations?.sdk;
						delete sanitizedBrand?.no_of_community;
						delete sanitizedBrand?.is_claimed;
					}
					set({ brand: sanitizedBrand });
				},
				setIsMobile(isMobile) {
					set({ isMobile });
				},
				setIsVisitorAdded(isVisitorAdded) {
					set({ isVisitorAdded });
				},
				setDeviceId(deviceId) {
					set({ deviceId });
				},
				updateBrandInfoGlobally({ updatedBrandName, updatedProfileImage, termsDetail }) {
					// Update the brand details in the application state
					// @ts-ignore
					set((state) => ({
						brand: {
							...state.brand,
							name: updatedBrandName || state.brand?.name,
							...(updatedProfileImage && {
								logo: updatedProfileImage, // Update the brand logo if a new one is provided
							}),
							...(termsDetail && {
								terms_detail: termsDetail,
							}),
						},
					}));
				},
				setBrandInfo(brandInfo: TBrandInfo) {
					set({ brandInfo });
				},
				setPermissions(permissions: TPermissions, role: StatesType['role']) {
					set({ permissions, role });
				},
				setFonts(fonts: TFont[] = []) {
					set({ fonts });
				},
				reset() {
					// Clear local storage auth data when resetting store
					localStorage.removeItem('auth-token');
					localStorage.removeItem('auth-refresh-token');
					localStorage.removeItem('user');
					localStorage.removeItem('selectedBrand');

					set({ ...initialStates });
				},
			};
		},
		{ storage: createJSONStorage(() => localStorage), name: 'options' },
	),
);
