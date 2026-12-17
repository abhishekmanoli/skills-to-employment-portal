import React, { Children, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

/** Reads <option> children into plain { value, label, disabled } objects. */
const parseOptions = (children) =>
  Children.toArray(children)
    .filter((child) => child?.props)
    .map(({ props }) => ({
      value: String(props.value ?? props.children),
      label: props.children,
      disabled: Boolean(props.disabled),
    }));

/**
 * Styled replacement for the native <select>: same props (value, onChange(e), <option> children),
 * but the list is rendered by us so it matches the app theme instead of the browser default.
 */
export const SelectMenu = ({ value, onChange, children, className, disabled, id, placeholder = 'Select…' }) => {
  const options = useMemo(() => parseOptions(children), [children]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [rect, setRect] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selectedIndex = options.findIndex((o) => o.value === String(value));
  const selected = options[selectedIndex];

  const openMenu = () => {
    if (disabled) return;
    setRect(triggerRef.current.getBoundingClientRect());
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (option) => {
    if (option.disabled) return;
    onChange?.({ target: { value: option.value } });
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!triggerRef.current?.contains(e.target) && !menuRef.current?.contains(e.target)) setOpen(false);
    };
    const dismiss = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismiss, true);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [open]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') return setOpen(false);
    if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    if (!open) return openMenu();
    if (e.key === 'Enter' || e.key === ' ') return active >= 0 && choose(options[active]);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    setActive((i) => (i + step + options.length) % options.length);
  };

  const menuStyle = rect && {
    position: 'fixed',
    left: rect.left,
    top: rect.bottom + 6,
    minWidth: rect.width,
    maxHeight: Math.max(160, window.innerHeight - rect.bottom - 16),
  };

  return (
    <>
      <button
        type="button"
        id={id}
        ref={triggerRef}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          'inline-flex items-center justify-between gap-2 text-left cursor-pointer transition-colors',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/30 disabled:opacity-50 disabled:cursor-not-allowed',
          className,
        )}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown className={cn('w-4 h-4 flex-shrink-0 text-neutral-400 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && createPortal(
        <ul
          ref={menuRef}
          role="listbox"
          style={menuStyle}
          className="z-[100] overflow-auto rounded-2xl bg-white p-1.5 shadow-elevated ring-1 ring-black/5 animate-in fade-in duration-150"
        >
          {options.map((option, i) => {
            const isSelected = i === selectedIndex;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(option)}
                className={cn(
                  'flex items-center justify-between gap-6 rounded-xl px-3 py-2 text-sm cursor-pointer whitespace-nowrap transition-colors',
                  isSelected ? 'font-semibold text-neutral-900' : 'text-neutral-700',
                  i === active && !option.disabled && 'bg-brand-50',
                  option.disabled && 'opacity-40 cursor-not-allowed',
                )}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="w-4 h-4 text-brand-600" />}
              </li>
            );
          })}
        </ul>,
        document.body,
      )}
    </>
  );
};
