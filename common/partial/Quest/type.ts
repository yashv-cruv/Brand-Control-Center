export type Requirement = {
	id: string;
	action: string;
	times: number;
	title: string;
	entity: string;
};

export type Quest = {
	id?: string;
	title: string;
	description: string | null;
	objective: string;
	tileImage: string;
	startDate: string;
	endDate: string | null;
	requirements: Requirement[];
	totalBudget: number;
	// either fixed or dynamic
	earningType: 'fixed' | 'dynamic';
	maxEarnings: number;
	stepsCleared: number;
};
