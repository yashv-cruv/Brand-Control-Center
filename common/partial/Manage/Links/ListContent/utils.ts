export function toggleSetItem<T>(set: Set<T>, item: T): Set<T> {
	const newSet = new Set(set);

	if (newSet.has(item)) {
		newSet.delete(item);
	} else {
		newSet.add(item);
	}

	return newSet;
}

export function toggleSelectAll<T>(items: T[], current: Set<T>): Set<T> {
	// If already all selected → clear
	if (current.size === items.length) {
		return new Set(); // unselect all
	}

	// Else select all
	return new Set(items);
}
