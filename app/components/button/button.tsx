import React from 'react';
import './button.scss';

interface ButtonProps {
	children?: React.ReactNode;
	icon?: React.ReactNode;
	className?: string;
	onClick?: (e: React.MouseEvent | React.KeyboardEvent) => void;
	onMouseDown?: (e: React.MouseEvent) => void;
	onMouseUp?: (e: React.MouseEvent) => void;
	onMouseLeave?: (e: React.MouseEvent) => void;
	onTouchStart?: (e: React.TouchEvent) => void;
	onTouchEnd?: (e: React.TouchEvent) => void;
	disabled?: boolean;
	ariaLabel?: string;
	htmlFor?: string;
	as?: 'button' | 'label';
	testId?: string;
}

export const Button: React.FC<ButtonProps> = React.memo(({
	children,
	icon,
	className = '',
	onClick,
	onMouseDown,
	onMouseUp,
	onMouseLeave,
	onTouchStart,
	onTouchEnd,
	disabled,
	ariaLabel,
	htmlFor,
	as = 'button',
	testId,
}) => {
	const commonProps = {
		className: `${className} ${disabled ? 'disabled' : ''}`,
		onClick,
		onMouseDown,
		onMouseUp,
		onMouseLeave,
		onTouchStart,
		onTouchEnd,
		'aria-label': ariaLabel,
		'data-testid': testId,
	};

	if (as === 'label') {
		return (
			<label {...commonProps} htmlFor={htmlFor}>
				{icon}
				{children}
			</label>
		);
	}

	return (
		<button
			type="button"
			disabled={disabled}
			{...commonProps}
		>
			{icon}
			{children}
		</button>
	);
});
