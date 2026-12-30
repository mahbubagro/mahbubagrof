"use client";

import { useEffect, useRef, useState } from "react";

export default function SearchableSelect({ value, options, placeholder = "নির্বাচন করুন", onChange, disabled = false, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef(null);
  const selected = options.find((option) => option.value === value);
  const filtered = options.filter((option) => `${option.label} ${option.meta || ""}`.toLocaleLowerCase("bn-BD").includes(search.trim().toLocaleLowerCase("bn-BD")));

  useEffect(() => {
    if (!open) return undefined;
    function handleOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function choose(option) {
    onChange(option.value);
    setSearch("");
    setOpen(false);
  }

  return (
    <div className={`searchable-select${open ? " open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="searchable-select-trigger"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
      >
        <span className={selected ? "" : "placeholder"}>{selected?.label || placeholder}</span>
        <span className="searchable-select-chevron" aria-hidden="true">⌄</span>
      </button>
      {open && <div className="searchable-select-menu" role="listbox" aria-label={ariaLabel}>
        <label className="searchable-select-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="খুঁজুন..." autoFocus />
        </label>
        <div className="searchable-select-options">
          {filtered.map((option) => <button
            type="button"
            role="option"
            aria-selected={option.value === value}
            className={`searchable-select-option${option.value === value ? " selected" : ""}`}
            onClick={() => choose(option)}
            key={option.value}
          >
            <span>
              <strong>{option.label}</strong>
              {option.meta && <small>{option.meta}</small>}
            </span>
            {option.value === value && <b aria-hidden="true">✓</b>}
          </button>)}
          {filtered.length === 0 && <p className="searchable-select-empty">কোনো রেকর্ড পাওয়া যায়নি</p>}
        </div>
      </div>}
    </div>
  );
}
