// NestButton component
//
// Opens the NestList in its row; NestNav sets aria-expanded and aria-controls.
//
// Props:
//   className -- string, optional. CSS class name.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <button>.

import React from "react";

export interface NestButtonProps {
    className?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function NestButton({ className = "", children, ...restProps }: NestButtonProps) {
    return (
        <button
            type="button"
            className={`nest-button ${className}`}
            {...restProps}
        >
            {children}
        </button>
    );
}
