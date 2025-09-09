import React from 'react';
import { Search } from 'lucide-react';

export function PortalSearch({ searchTerm, onSearchChange }) {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <Search className="h-4 w-4 text-gray-400" />
      </div>
      <input
        type="text"
        className="pl-10 pr-4 py-2 w-full bg-white border border-gray-300 rounded-md shadow-sm 
                  text-sm text-gray-700 placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                  transition-all duration-200"
        placeholder="Rechercher un portail..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      {searchTerm && (
        <button
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
          onClick={() => onSearchChange('')}
        >
          <span className="text-lg">×</span>
        </button>
      )}
    </div>
  );
}