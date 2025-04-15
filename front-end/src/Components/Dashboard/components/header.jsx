import React from "react";

export function Header() {
    return (
      <header className="bg-indigo-700 text-white h-16 flex items-center px-6 shadow-md sticky top-0 z-10">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center">
            <span className="text-xl mr-3">☰</span>
            <h1 className="text-xl font-bold">GestPortail Admin</h1>
          </div>
          <div className="flex items-center">
            <span className="mr-4">Admin User</span>
            <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
              <span>👤</span>
            </div>
          </div>
        </div>
      </header>
    );
  }