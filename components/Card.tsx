
import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <div className={`bg-gray-800/50 border border-gray-700/50 rounded-xl shadow-lg p-4 ${className}`}>
            {children}
        </div>
    );
};

export default Card;
