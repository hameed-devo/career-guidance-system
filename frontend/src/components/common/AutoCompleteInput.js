import React, { useState, useRef, useEffect } from 'react';
import './AutoCompleteInput.css';

const AutoCompleteInput = ({ 
  suggestions, 
  placeholder, 
  onSelect, 
  multiSelect = false, 
  value,
  onChange,
  label,
  helperText
}) => {
  const [inputValue, setInputValue] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState(suggestions || []);
  const [showSuggestions, setShowSuggestions] = useState(false);
  // Initialize selectedItems safely - always array for multiSelect, string for single-select
  const [selectedItems, setSelectedItems] = useState(() => {
    if (multiSelect) {
      return Array.isArray(value) ? value : (value ? [value] : []);
    } else {
      return value || '';
    }
  });
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const isSelectingRef = useRef(false);
  const lastValueRef = useRef(undefined);

  // Initialize inputValue from value prop on mount
  useEffect(() => {
    if (multiSelect) {
      // For multi-select, always ensure selectedItems is an array
      const normalizedValue = Array.isArray(value) ? value : (value ? [value] : []);
      setSelectedItems(normalizedValue);
    } else {
      // For single-select, selectedItems is a string
      const normalizedValue = value || '';
      setSelectedItems(normalizedValue);
      // For single-select, sync inputValue with the selected value from parent
      // Only sync if value prop changed externally (not from our own selection)
      if (lastValueRef.current === undefined) {
        // Initial mount - set inputValue to value
        setInputValue(normalizedValue);
        lastValueRef.current = value;
      } else if (lastValueRef.current !== value) {
        // Value prop changed externally - sync it
        setInputValue(normalizedValue);
        lastValueRef.current = value;
      }
    }
  }, [value, multiSelect]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);

    // Filter suggestions based on input, excluding already selected items for multi-select
    let filtered = suggestions.filter(suggestion =>
      suggestion.toLowerCase().includes(value.toLowerCase())
    );
    
    if (multiSelect) {
      const currentItems = Array.isArray(selectedItems) ? selectedItems : [];
      filtered = filtered.filter(s => !currentItems.includes(s));
    }
    
    setFilteredSuggestions(filtered);
    setShowSuggestions(true); // Show suggestions when typing
    
    if (onChange) {
      onChange(value);
    }
  };
  
  const handleInputFocus = () => {
    // Show all suggestions when input is focused, excluding selected items for multi-select
    let filtered = suggestions;
    if (multiSelect) {
      const currentItems = Array.isArray(selectedItems) ? selectedItems : [];
      filtered = suggestions.filter(s => !currentItems.includes(s));
    }
    setFilteredSuggestions(filtered);
    setShowSuggestions(true);
  };
  
  const handleInputBlur = (e) => {
    // Don't hide suggestions if clicking on a suggestion
    if (!isSelectingRef.current) {
      setTimeout(() => {
        if (!isSelectingRef.current) {
          setShowSuggestions(false);
          // For single-select, restore the selected value if input was cleared
          if (!multiSelect && selectedItems && !inputValue) {
            setInputValue(selectedItems);
          }
        }
      }, 200);
    }
  };

  const handleSelect = (suggestion) => {
    isSelectingRef.current = true;
    
    if (multiSelect) {
      // For multi-select, ensure we're working with an array
      const currentItems = Array.isArray(selectedItems) ? selectedItems : [];
      
      // Limit to 5 companies
      if (currentItems.length >= 5) {
        alert('You can select up to 5 companies maximum.');
        isSelectingRef.current = false;
        return;
      }
      
      const newSelectedItems = [...currentItems];
      if (!newSelectedItems.includes(suggestion)) {
        newSelectedItems.push(suggestion);
        setSelectedItems(newSelectedItems);
        if (onSelect) onSelect(newSelectedItems);
      }
      setInputValue(''); // Clear input for multi-select after selection
      // Keep suggestions visible for multi-select
      setShowSuggestions(true);
      setFilteredSuggestions(suggestions.filter(s => !newSelectedItems.includes(s)));
    } else {
      // For single-select, selectedItems is a string
      setSelectedItems(suggestion);
      setInputValue(suggestion); // Set input to selected value for single-select
      lastValueRef.current = suggestion; // Update ref to prevent unnecessary sync
      if (onSelect) onSelect(suggestion);
      setShowSuggestions(false);
    }
    
    // Reset the flag after a brief delay
    setTimeout(() => {
      isSelectingRef.current = false;
    }, 300);
  };

  const handleRemoveItem = (item) => {
    // Ensure selectedItems is an array before filtering
    const itemsArray = Array.isArray(selectedItems) ? selectedItems : [];
    const newSelectedItems = itemsArray.filter(i => i !== item);
    setSelectedItems(newSelectedItems);
    if (onSelect) onSelect(newSelectedItems);
  };

  const handleClickOutside = (event) => {
    if (inputRef.current && !inputRef.current.contains(event.target)) {
      setShowSuggestions(false);
      isSelectingRef.current = false;
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Normalize selectedItems to always be an array when in multiSelect mode
  const selectedItemsArray = multiSelect 
    ? (Array.isArray(selectedItems) ? selectedItems : [])
    : [];

  return (
    <div className="autocomplete-container" ref={inputRef}>
      {label && <label>{label}</label>}
      <div className="autocomplete-input-wrapper">
        {multiSelect && selectedItemsArray.length > 0 && (
          <div className="selected-items">
            {selectedItemsArray.map((item, index) => (
              <div key={index} className="selected-item">
                {item}
                <button 
                  type="button" 
                  className="remove-item"
                  onClick={() => handleRemoveItem(item)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={(e) => {
            // Allow adding custom company on Enter (for multi-select only)
            if (multiSelect && e.key === 'Enter' && inputValue.trim() && !suggestions.includes(inputValue.trim())) {
              e.preventDefault();
              const currentItems = Array.isArray(selectedItems) ? selectedItems : [];
              if (currentItems.length < 5 && !currentItems.includes(inputValue.trim())) {
                const newItems = [...currentItems, inputValue.trim()];
                setSelectedItems(newItems);
                if (onSelect) onSelect(newItems);
                setInputValue('');
                setShowSuggestions(true);
              }
            }
          }}
          placeholder={multiSelect && Array.isArray(selectedItems) && selectedItems.length >= 5 
            ? "Maximum 5 companies selected" 
            : placeholder}
          className="autocomplete-input"
          disabled={multiSelect && Array.isArray(selectedItems) && selectedItems.length >= 5}
        />
      </div>
      {showSuggestions && filteredSuggestions.length > 0 && (
        <ul className="suggestions-list" ref={suggestionsRef}>
          {filteredSuggestions.map((suggestion, index) => (
            <li
              key={index}
              className="suggestion-item"
              onMouseDown={(e) => {
                e.preventDefault(); // Prevent input blur
                handleSelect(suggestion);
              }}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
      {helperText && (
        <div className="helper-text">
          {helperText}
          {multiSelect && Array.isArray(selectedItems) && (
            <span className="selection-count">
              ({selectedItems.length}/5 selected)
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default AutoCompleteInput;