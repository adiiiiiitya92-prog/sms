import React, { useEffect, useState } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

export const SearchInput = ({ placeholder = "Search...", onSearch, delay = 300 }) => {
  const [value, setValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setIsTyping(true);
    const timer = setTimeout(() => {
      onSearch && onSearch(value);
      setIsTyping(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  const handleClear = () => {
    setValue("");
  };

  return (
    <div className="relative w-full max-w-sm">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
        <Search size={18} />
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white border border-border rounded-radius-sm pl-9 pr-8 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
      />

      <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center space-x-1.5">
        {isTyping && value.length > 0 ? (
          <Loader2 size={15} className="animate-spin text-text-muted" />
        ) : null}
        
        {value.length > 0 && (
          <button 
            onClick={handleClear}
            className="text-text-muted hover:text-text-primary transition-colors focus:outline-none"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchInput;
