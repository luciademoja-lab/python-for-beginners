import React from 'react';
import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
};

const Button: React.FC<ButtonProps> = ({ variant = 'primary', className = '', ...props }) => {
  const variantClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';
  return <button className={`${variantClass} ${className}`} {...props} />;
};

export default Button;
