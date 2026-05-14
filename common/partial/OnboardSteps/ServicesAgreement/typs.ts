export type TKind = 'settings' | 'term-sheet' | 'contract' | undefined;

export type TAgreementDetails = {
	genuin: string;
	brand: string;
	signedAt?: string;
	acceptBy?: string;
	costPerMinute?: number;
	isRevShareWaived?: boolean;
	notes?: string;
	receivedBy?: string;
};
