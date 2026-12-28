import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function CustomSelect({
  value,
  options,
  onChange,
  ariaLabel,
  isActive = false,
  align = 'left',
}) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const selectedOption = options[selectedIndex] || options[0];

  useEffect(() => {
    if (!open) return undefined;

    // Auto-scroll open dropdown into view if clipped inside a scrollable container
    const rafId = window.requestAnimationFrame(() => {
      menuRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    const handleOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setHighlightedIndex((prev) =>
          prev < options.length - 1 ? prev + 1 : 0
        );
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : options.length - 1
        );
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const chosen = options[highlightedIndex];
        if (chosen) {
          onChange(chosen.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, highlightedIndex, options, onChange]);

  const toggleOpen = () => {
    if (open) {
      setOpen(false);
    } else {
      setHighlightedIndex(selectedIndex);
      setOpen(true);
    }
  };

  return (
    <div className="custom-select-wrap" ref={wrapRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`custom-select-trigger ${isActive ? 'is-active' : ''} ${
          open ? 'is-open' : ''
        }`}
        onClick={toggleOpen}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="custom-select-value">{selectedOption?.label}</span>
        <ChevronDown
          size={14}
          className={`custom-select-chevron ${open ? 'rotated' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={menuRef}
          className={`custom-select-menu ${align === 'right' ? 'align-right' : ''}`}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((opt, index) => {
            const isSelected = opt.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`custom-select-option ${
                  isSelected ? 'is-selected' : ''
                } ${isHighlighted ? 'is-highlighted' : ''}`}
                onMouseEnter={() => setHighlightedIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  onChange(opt.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
