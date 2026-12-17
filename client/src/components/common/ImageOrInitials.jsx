import React, { useState } from 'react';
import { cn } from '../../utils/cn';

/** Shows the image when there is one, otherwise the name's initials (e.g. "AS" for Aarav Sharma). */
export const ImageOrInitials = ({ src, name = '', className }) => {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img src={src} alt={name} onError={() => setBroken(true)} className={cn('object-cover border border-neutral-200', className)} />;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
  return (
    <div className={cn('flex items-center justify-center flex-shrink-0 bg-orange-50 text-orange-700 font-bold border border-orange-200 text-xs', className)} aria-label={name}>
      {initials}
    </div>
  );
};
