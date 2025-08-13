import React from 'react';

interface IconProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: React.ReactNode;
}

const Icon: React.FC<IconProps> = ({ icon, className, ...props }) => {
  return (
    <div className={className} {...props}>
      {icon}
    </div>
  );
};

export default Icon;
