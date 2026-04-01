import React, { useState, useRef, useEffect } from 'react';
import { X, Search } from 'lucide-react';

interface SearchMultiSelectProps<T> {
  items: T[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  placeholder: string;
  searchFilter: (item: T, query: string) => boolean;
  renderItem: (item: T) => React.ReactNode;
  renderSelectedItem: (item: T) => React.ReactNode;
  getItemId: (item: T) => string;
  onCreateNew?: (query: string) => void;
  createNewText?: (query: string) => string;
}

export function SearchMultiSelect<T>({
  items,
  selectedIds,
  onChange,
  placeholder,
  searchFilter,
  renderItem,
  renderSelectedItem,
  getItemId,
  onCreateNew,
  createNewText
}: SearchMultiSelectProps<T>) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredItems = query.trim() === '' ? [] : items.filter(item => searchFilter(item, query) && !selectedIds.includes(getItemId(item)));
  const selectedItems = items.filter(item => selectedIds.includes(getItemId(item)));

  const handleSelect = (id: string) => {
    onChange([...selectedIds, id]);
    setQuery('');
  };

  const handleRemove = (id: string) => {
    onChange(selectedIds.filter(selectedId => selectedId !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        handleSelect(getItemId(filteredItems[0]));
      } else if (query.trim() !== '' && onCreateNew) {
        onCreateNew(query.trim());
        setQuery('');
      }
    } else if (e.key === 'Backspace' && query === '' && selectedIds.length > 0) {
      handleRemove(selectedIds[selectedIds.length - 1]);
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="min-h-[42px] p-1.5 border border-neutral-300 rounded-md bg-white flex flex-wrap gap-1.5 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent">
        {selectedItems.map(item => (
          <div key={getItemId(item)} className="flex items-center gap-1 bg-neutral-100 px-2 py-1 rounded-md text-sm border border-neutral-200">
            {renderSelectedItem(item)}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove(getItemId(item));
              }}
              className="p-0.5 hover:bg-neutral-200 rounded text-neutral-500"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <div className="flex-1 min-w-[120px] flex items-center gap-1.5 px-1">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none focus:outline-none text-sm py-1"
            placeholder={selectedIds.length === 0 ? placeholder : ''}
          />
        </div>
      </div>

      {isFocused && query.trim() !== '' && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
          {filteredItems.length > 0 ? (
            <div className="p-1">
              {filteredItems.map((item, index) => (
                <button
                  key={getItemId(item)}
                  type="button"
                  onClick={() => handleSelect(getItemId(item))}
                  className={`w-full text-left px-3 py-2 rounded-sm text-sm hover:bg-neutral-100 flex items-center gap-2 ${index === 0 ? 'bg-neutral-50' : ''}`}
                >
                  {renderItem(item)}
                  {index === 0 && <span className="ml-auto text-[10px] text-neutral-400 uppercase tracking-wider">Press Enter</span>}
                </button>
              ))}
            </div>
          ) : (
            <div className="p-3 text-sm text-neutral-500 text-center">
              {onCreateNew ? (
                <span>Press <kbd className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-200 rounded text-xs">Enter</kbd> to {createNewText ? createNewText(query) : `create new "${query}"`}</span>
              ) : (
                'No results found'
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
