import React from 'react';

/** Shared page backdrop: warm cream with soft CSS-only peach/orange light (no image). Used by every area of the app. */
export const FlowBackdrop = ({ layerClass = 'z-0' }) => <div aria-hidden="true" className={`peach-bg ${layerClass}`} />;
