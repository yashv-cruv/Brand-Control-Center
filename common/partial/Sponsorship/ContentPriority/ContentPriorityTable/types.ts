import { IInputProps } from '@components/bootstrap/forms/Input';
import { ITextareaProps } from '@components/bootstrap/forms/Textarea';

export interface TableRow {
	id: string; // For change position this is the index number
	uuid: string;
	thumb_url: string;
	nickname: string;
	description: string;
	linkouts: [];
	pixel_url: string;
	gtm_track_id: string;
}

export interface TableCellProps {
	rowId: string;
	field: string;
	value: any;
	type: 'text' | 'number';
	onChange: (rowId: string, field: string, value: any) => void;
}

export interface TableInputCellProps extends IInputProps {
	rowId: string;
	onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
	placeholder?: string;
	value?: string | number;
	disabled?: boolean;
	[key: string]: any;
}

export interface TableTextAreaCellProps extends ITextareaProps {
	rowId: string;
	onChange: (rowId: string, field: string, value: any) => void;
	placeholder?: string;
	value?: string;
	disabled?: boolean;
	[key: string]: any;
}

export interface TableThumbnailCellProps {
	rowId: string;
	thumbnail: string;
}

export interface TableRowProps {
	row: TableRow;
	rowIndex: number;
	isReadOnly?: boolean;
	// onRowChange: (rowId: string, field: string, value: any) => void;
}

export interface ColumnDef {
	key: string;
	label: string;
	isSort: boolean;
	tooltip?: string;
	// hasInput: boolean;
	// type: 'text' | 'textarea' | 'linkout';
}

export interface Linkout {
	title: string;
	url: string;
}

export type TLink = {
	id: string;
	image: string;
	link: string;
	position: number;
	title: string;
};

export type TLinkout = {
	cta_text: string;
	cta_link: string;
	cta_metadata?: any;
	style: number;
	links: TLink[];
};

export interface LinkoutCellProps {
	rowId: string;
	field: string;
	linkouts: TLinkout[];
	onChange: (linkouts: any[]) => void;
	isReadOnly?: boolean;
}

export interface SwipeableRowProps {
	draggableId: string;
	index: number;
	children: React.ReactNode;
}

export type CSSProperties = React.CSSProperties;
