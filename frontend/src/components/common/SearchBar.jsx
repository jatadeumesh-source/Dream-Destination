
import { useState } from "react";
import "./SearchBar.css";

export default function SearchBar({
  placeholder = "Search your dream destination...",
  onSearch,
  defaultValue = "",
  buttonText = "Search",
}) {
  const [searchValue, setSearchValue] = useState(defaultValue);

  const handleSubmit = (event) => {
    event.preventDefault();

    const query = searchValue.trim();

    if (!query) return;

    onSearch?.(query);
  };

  const handleClear = () => {
    setSearchValue("");
    onSearch?.("");
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <span className="search-icon" aria-hidden="true">
        ⌕
      </span>

      <input
        type="search"
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />

      {searchValue && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}

      <button type="submit" className="search-submit-btn">
        {buttonText}
      </button>
    </form>
  );
}
