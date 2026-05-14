'use client';

import { getVariablesAPI } from '@lib/api/placement';
import React, { useContext, useEffect, useState } from 'react';

export interface Variable {
	label: string;
	usageCount: number;
}
export interface VariableContextType {
	variables: Variable[];
	refetchVariables: () => void;
}
interface VariableProviderProps {
	children: React.ReactNode;
}

export const VariableContext = React.createContext<VariableContextType | undefined>(undefined);

export const VariableProvider: React.FC<VariableProviderProps> = ({ children }) => {
	const [variables, setVariables] = useState<Variable[]>([]);

	const refetchVariables = async () => {
		getVariablesAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					const parseVariableData = data.map((item: any) => ({
						label: item.variable,
						usageCount: item?.usage_count || 0,
					}));
					setVariables(parseVariableData);
				} else {
					setVariables([]);
				}
			})
			.catch(() => setVariables([]));
	};

	// Optionally, fetch variables when the provider mounts
	useEffect(() => {
		refetchVariables();

		return () => {
			setVariables([]);
		};
	}, []);

	return (
		// eslint-disable-next-line react/jsx-no-constructed-context-values
		<VariableContext.Provider value={{ variables, refetchVariables }}>
			{children}
		</VariableContext.Provider>
	);
};

// Custom Hook For useVariable
export const useVariables = (): VariableContextType => {
	const context = useContext(VariableContext);

	if (!context) {
		throw new Error('useVariables must be used within a VariableProvider');
	}

	return context;
};
