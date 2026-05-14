import React, {
	createContext,
	useContext,
	useState,
	useRef,
	ReactNode,
	useMemo,
	useCallback,
} from 'react';

// Define types for different modal states
export type ModalType = 'community' | 'group' | 'update-community' | 'update-group' | null;

type ModalState = {
	isOpen: boolean;
	type: ModalType;
	openedFrom: string | null;
	responseData?: any | null;
};

type ModalContextType = {
	modalState: ModalState;
	openModal: (type: ModalType, openedFrom?: string) => void;
	closeModal: () => void;
	setModalResponse: (data: any) => void;
	responseData?: any | null;
	onDoneCallback: React.MutableRefObject<((data: any) => void) | null>;
	setOnDoneCallback: (cb: ((data: any) => void) | null) => void;
};

// Create the context with default values
const ModalContext = createContext<ModalContextType>({
	modalState: {
		isOpen: false,
		type: null,
		openedFrom: null,
	},
	openModal: () => {},
	closeModal: () => {},
	setModalResponse: () => {},
	onDoneCallback: { current: null },
	setOnDoneCallback: () => {},
});

// Custom hook to use the modal context
export const useModal = () => useContext(ModalContext);

export const ModalProvider: React.FC<{
	children: ReactNode;
}> = ({ children }) => {
	const [modalState, setModalState] = useState<ModalState>({
		isOpen: false,
		type: null,
		openedFrom: null,
		responseData: null,
	});
	const onDoneCallbackRef = useRef<((data: any) => void) | null>(null);

	const setOnDoneCallback = useCallback((cb: ((data: any) => void) | null) => {
		onDoneCallbackRef.current = cb;
	}, []);

	const openModal = useCallback((type: ModalType, openedFrom?: string) => {
		setModalState({
			isOpen: true,
			type,
			openedFrom: openedFrom ?? null,
		});
	}, []);

	const closeModal = useCallback(() => {
		setModalState({
			isOpen: false,
			type: null,
			openedFrom: null,
		});
	}, []);

	const setModalResponse = useCallback((data: any) => {
		setModalState((prev) => ({
			...prev,
			responseData: data,
		}));
	}, []);

	const contextValue = useMemo(
		() => ({
			modalState,
			openModal,
			closeModal,
			setModalResponse,
			responseData: modalState.responseData,
			onDoneCallback: onDoneCallbackRef,
			setOnDoneCallback,
		}),
		[modalState, openModal, closeModal, setModalResponse, setOnDoneCallback],
	);

	return <ModalContext.Provider value={contextValue}>{children}</ModalContext.Provider>;
};
