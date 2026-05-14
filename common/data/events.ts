import dayjs from 'dayjs';
import USERS, { IUserProps } from './userDummyData';

export interface IEvents {
	id?: number;
	start?: Date;
	end?: Date;
	user?: IUserProps;
	[key: string]: any;
}
const events: IEvents[] = [
	{
		id: 0,
		start: dayjs().startOf('month').add(4, 'day').startOf('day').add(9, 'hour').toDate(),
		end: dayjs().startOf('month').add(4, 'day').startOf('day').add(10.5, 'hour').toDate(),
		user: USERS.JOHN,
	},
	{
		id: 1,
		start: dayjs().startOf('day').add(9.75, 'hour').toDate(),
		end: dayjs().startOf('day').add(11.25, 'hour').toDate(),
		user: USERS.JOHN,
	},
	{
		id: 2,
		start: dayjs().startOf('month').add(14, 'day').startOf('day').add(9.75, 'hour').toDate(),
		end: dayjs().startOf('month').add(14, 'day').startOf('day').add(10.5, 'hour').toDate(),
		user: USERS.JOHN,
	},
	{
		id: 3,

		start: dayjs().startOf('month').add(14, 'day').startOf('day').add(11, 'hour').toDate(),
		end: dayjs().startOf('month').add(14, 'day').startOf('day').add(12, 'hour').toDate(),
		user: USERS.JOHN,
	},
	{
		id: 4,
		start: dayjs().startOf('month').add(9, 'day').startOf('day').add(11, 'hour').toDate(),
		end: dayjs().startOf('month').add(9, 'day').startOf('day').add(12, 'hour').toDate(),
		user: USERS.JOHN,
	},
	{
		id: 4,
		start: dayjs().startOf('month').add(11, 'day').startOf('day').add(11, 'hour').toDate(),
		end: dayjs().startOf('month').add(11, 'day').startOf('day').add(12, 'hour').toDate(),
		user: USERS.GRACE,
	},
	{
		id: 5,
		start: dayjs().startOf('month').add(13, 'day').startOf('day').add(11, 'hour').toDate(),
		end: dayjs().startOf('month').add(13, 'day').startOf('day').add(12, 'hour').toDate(),
		user: USERS.GRACE,
	},
	{
		id: 6,
		start: dayjs().startOf('hour').toDate(),
		end: dayjs().startOf('hour').add(1.5, 'hour').toDate(),
		user: USERS.GRACE,
	},
	{
		id: 7,
		start: dayjs().startOf('month').add(15, 'day').startOf('day').add(11, 'hour').toDate(),
		end: dayjs().startOf('month').add(15, 'day').startOf('day').add(12, 'hour').toDate(),
		user: USERS.JANE,
	},
	{
		id: 8,
		start: dayjs().startOf('month').add(18, 'day').startOf('day').add(10, 'hour').toDate(),
		end: dayjs().startOf('month').add(18, 'day').startOf('day').add(11, 'hour').toDate(),
		user: USERS.JANE,
	},
	{
		id: 9,
		start: dayjs().startOf('month').add(22, 'day').startOf('day').add(9, 'hour').toDate(),
		end: dayjs().startOf('month').add(24, 'day').startOf('day').add(17, 'hour').toDate(),
		user: USERS.RYAN,
	},
	{
		id: 10,
		start: dayjs().startOf('month').add(19, 'day').startOf('day').add(13, 'hour').toDate(),
		end: dayjs().startOf('month').add(19, 'day').startOf('day').add(15, 'hour').toDate(),
		user: USERS.ELLA,
	},
];

export default events;
