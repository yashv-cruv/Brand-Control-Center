import { AvatarData, ExistingAvatarDetailsType, IAvatar } from '@type/pages/avatar-type';
import { create } from 'zustand';

type StatesType = {
	avatarId: string | null;
	avatarImageDetails: AvatarData | null;
	avatarAudioDetails: AvatarData | null;
	actionModal: { open: boolean; action: string };
	existingAvatarDetails: ExistingAvatarDetailsType | null;
	avatarListData: {
		avatars: IAvatar[];
		processing_avatars_name: { name: string }[];
		failed_avatars_name: { name: string }[];
		my_avatars_count: number;
		library_avatars_count: number;
		active_avatars_count: number;
		filter?: string;
	};
	faceDetectionError?: string | null;
};

type ActionType = {
	setAvatarId: (avatarId: string | null) => void;
	setAvatarImageDetails: (avatarImageDetails: AvatarData | null) => void;
	setAvatarAudioDetails: (avatarAudioDetails: AvatarData | null) => void;
	setActionModal: ({ open, action }: { open: boolean; action: string }) => void;
	setExistingAvatarDetails: (existingAvatarDetails: ExistingAvatarDetailsType | null) => void;
	setAvatarListData: (updates: Partial<StatesType['avatarListData']>) => void;
	updateAvatar: (avatarId: string, updatedData: Partial<IAvatar>) => void;
	addAvatars: (newAvatars: IAvatar[]) => void;
	setFaceDetectionError: (faceDetectionError: string | null) => void;
};

const initialStates: StatesType = {
	avatarId: '',
	avatarImageDetails: null,
	avatarAudioDetails: null,
	actionModal: {
		open: false,
		action: '',
	},
	existingAvatarDetails: null,
	avatarListData: {
		avatars: [],
		processing_avatars_name: [],
		failed_avatars_name: [],
		my_avatars_count: 0,
		library_avatars_count: 0,
		active_avatars_count: 0,
	},
	faceDetectionError: null,
};

// create store
export const useManageAvatarStore = create<StatesType & ActionType>((set) => ({
	...initialStates,
	setAvatarId(avatarId) {
		set({ avatarId });
	},
	setAvatarImageDetails(avatarImageDetails) {
		set({ avatarImageDetails });
	},
	setAvatarAudioDetails(avatarAudioDetails) {
		set({ avatarAudioDetails });
	},
	setActionModal({ open, action }: { open: boolean; action: string }) {
		set((state) => ({
			...state,
			actionModal: {
				open,
				action,
			},
		}));
	},
	setExistingAvatarDetails(existingAvatarDetails) {
		set({ existingAvatarDetails });
	},
	setAvatarListData(updates) {
		set((state) => ({
			...state,
			avatarListData: {
				...state.avatarListData,
				...updates,
			},
		}));
	},
	updateAvatar(avatarId, updatedData) {
		set((state) => ({
			avatarListData: {
				...state.avatarListData,
				avatars: state.avatarListData.avatars.map((avatar) =>
					avatar.id === avatarId ? { ...avatar, ...updatedData } : avatar,
				),
			},
		}));
	},
	addAvatars(newAvatars) {
		set((state) => ({
			avatarListData: {
				...state.avatarListData,
				avatars: [...state.avatarListData.avatars, ...newAvatars],
			},
		}));
	},
	setFaceDetectionError(faceDetectionError) {
		set({ faceDetectionError });
	},
}));
