"use client";

import { useEffect, useId, useRef, useState } from "react";

export default function SearchableSelect({
  value,
  onChange,
  options = [],
  placeholder = "নির্বাচন করুন",
  disabled = false,
  ariaLabel,
  className = "",
  name,
  required = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return undefined;
    searchRef.current?.focus();
    function closeOnOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const normalizedQuery = query.trim().toLocaleLowerCase("bn-BD");
  const visibleOptions = options.filter((option) => (
    !normalizedQuery || `${option.label} ${option.searchText || ""}`.toLocaleLowerCase("bn-BD").includes(normalizedQuery)
  ));

  function choose(optionValue) {
    onChange({ target: { name, value: optionValue } });
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={rootRef} className={`searchable-select ${className}${disabled ? " is-disabled" : ""}${open ? " is-open" : ""}`}>
      {required && <input className="searchable-select-required" tabIndex="-1" required value={value || ""} readOnly aria-hidden="true" />}
      <button
        type="button"
        className="searchable-select-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={selected ? "" : "is-placeholder"}>{selected?.label || placeholder}</span>
        <i aria-hidden="true">⌄</i>
      </button>
      {open && (
        <div className="searchable-select-menu" id={listId} role="listbox" aria-label={ariaLabel}>
          {options.length > 5 && (
            <div className="searchable-select-search">
              <input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="খুঁজুন..." aria-label="অপশন খুঁজুন" />
            </div>
          )}
          <div className="searchable-select-options">
            {visibleOptions.map((option) => (
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={`searchable-select-option${option.value === value ? " is-selected" : ""}`}
                key={option.value}
                onClick={() => choose(option.value)}
              >
                <span>{option.label}</span>
                {option.value === value && <b aria-hidden="true">✓</b>}
              </button>
            ))}
            {visibleOptions.length === 0 && <p className="searchable-select-empty">কোনো অপশন পাওয়া যায়নি</p>}
          </div>
        </div>
      )}
    </div>
  );
}