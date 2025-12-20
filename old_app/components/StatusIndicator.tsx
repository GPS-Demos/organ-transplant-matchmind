
import React from 'react';
import { StatusColor } from '../types';

interface StatusIndicatorProps {
  color: StatusColor;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ color }) => {
  const colorMap: { [key in StatusColor]: string } = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    none: 'bg-transparent',
  };

  if (color === 'none') {
    return null;
  }

  return <div className={`w-4 h-4 rounded-full ${colorMap[color]}`}></div>;
};

export default StatusIndicator;
