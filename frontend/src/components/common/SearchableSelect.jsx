import { useState,useEffect,useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown ,Search,Check} from "lucide-react";
export const SearchableSelect = ({
  options,          // [{ value, label }]
  value,
  onChange,
  placeholder = "Select...",
  disabled = false,
  error,
  compact = false
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuPosition, setMenuPosition] = useState(null);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  const filtered =
    query.trim() === ""
      ? options
      : options.filter((o) =>
          o.label.toLowerCase().includes(query.toLowerCase())
        );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target) &&
        (!menuRef.current || !menuRef.current.contains(e.target))
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open || !triggerRef.current) return undefined;

    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPosition({ top: rect.bottom + 8, left: rect.left, width: rect.width });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between rounded-xl bg-white border text-left text-sm font-medium transition-all ${compact ? "h-9 px-3" : "px-4 py-2.5"}
          ${
            error
              ? "border-red-300 focus:ring-red-400"
              : "border-gray-200 focus:ring-blue-400"
          }
          ${disabled ? "bg-gray-100 cursor-not-allowed text-gray-400" : "hover:border-blue-300 text-gray-700"}
          focus:outline-none focus:ring-2`}
      >
        <span className={selected ? "text-gray-800" : "text-gray-400"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && !disabled && menuPosition && createPortal(
        <div ref={menuRef} style={menuPosition} className="fixed z-[200] max-h-72 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-[fadeIn_0.12s_ease-out]">
          <div className="p-2 border-b border-gray-100 sticky top-0 bg-white">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 rounded-lg border border-transparent focus:border-blue-300 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {filtered.length > 0 ? (
              filtered.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`w-full flex items-center justify-between px-3 ${compact ? "py-2.5" : "py-3"} text-[13px] text-left hover:bg-blue-50 transition-colors
                    ${
                      option.value === value
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-gray-700"
                    }`}
                >
                  {option.label}
                  {option.value === value && (
                    <Check className="w-4 h-4 text-blue-600" />
                  )}
                </button>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-sm text-gray-400">
                No matches found
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
