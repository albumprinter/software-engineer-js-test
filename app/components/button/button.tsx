import React from 'react';
import './button.scss';

interface ButtonProps {
	children?: React.ReactNode;
	icon?: React.ReactNode;
	className?: string;
	onClick?: (e: React.MouseEvent | React.KeyboardEvent) => void;
	disabled?: boolean;
	ariaLabel?: string;
	htmlFor?: string;
	as?: 'button' | 'label';
}

export const Button: React.FC<ButtonProps> = ({
	children,
	icon,
	className = '',
	onClick,
	disabled,
	ariaLabel,
	htmlFor,
	as = 'button',
}) => {
	const commonProps = {
		className,
		onClick,
		'aria-label': ariaLabel,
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
};
