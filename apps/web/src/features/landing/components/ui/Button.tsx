import './Button.scss';
import React from 'react';
import { Link } from 'react-router-dom';

const styles = {
  primary: 'btn btn--primary',
  rust: 'btn btn--rust',
  coral: 'btn btn--rust',
  ghost: 'btn btn--ghost',
  light: 'btn btn--light',
};

interface ButtonProps {
  variant?: keyof typeof styles;
  href?: string;
  to?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLElement>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  href,
  to,
  className = '',
  children,
  onClick,
  type = 'button',
  disabled = false,
}) => {
  const classes = `${styles[variant]} cursor-pointer ${className}`;
  const target = to ?? href;

  if (target) {
    if (target.startsWith('#') || target.startsWith('/#')) {
      return (
        <a href={target} className={classes} onClick={onClick}>
          {children}
        </a>
      );
    }
    return (
      <Link to={target} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} onClick={onClick}>
      {children}
    </button>
  );
};
