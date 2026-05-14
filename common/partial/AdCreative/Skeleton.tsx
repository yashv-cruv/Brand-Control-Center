// Skeleton.js
import classNames from 'classnames';
import React from 'react';

interface ISkeleton {
	type: string;
	styles?: React.CSSProperties;
}

const Skeleton = ({ type, styles }: ISkeleton) => {
	return <div className={classNames('skeleton', type)} style={styles} />;
};

export default Skeleton;
