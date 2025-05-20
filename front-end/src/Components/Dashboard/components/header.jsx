import React, { useState, useEffect } from "react";
import logo from "../../../images/logo.png";
import { useSidebar } from "./SidebarContext";
import { jwtDecode } from "jwt-decode";

// Helper function to generate avatar initials
function getAvatarInitials(name) {
  if (!name) return "";
  // Remove extra spaces and split by spaces
  const words = name.trim().split(/\s+/);
  // If just one word, take up to first two letters
  if (words.length === 1) {
    return words[0].substring(0, 2).toUpperCase();
  }
  // If two or more words, take first letter of each of the first two words
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function Header() {
  const { toggleSidebar } = useSidebar();
  const [showHelp, setShowHelp] = useState(false);
  // where i store the name of the user connected
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  // fill the state (user) with the appropriate value
  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const role = token? jwtDecode(token).roles[0] : null;
    if (token) {
      try {
        setUser(jwtDecode(token).full_name);
        setRole(Array.from(role).slice(5));
      } catch (e) {
        setUser(null);
      }
    }
  }, []); // Only on mount

  console.log(jwtDecode(sessionStorage.getItem("token")));
  return (
    <>
      <header className="bg-gradient-to-r from-indigo-800 to-indigo-600 text-white h-16 flex items-center px-6 shadow-lg sticky top-0 z-10">
        <div className="flex justify-between items-center w-full max-w-screen-2xl mx-auto">
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-md hover:bg-indigo-500 transition duration-200"
            >
              <span className="text-xl">☰</span>
            </button>
            <div className="flex items-center border-l border-indigo-500 pl-3 ml-1">
              <img src={logo} alt="PORTNET Logo" className="h-12 mr-3" />
              <h1 className="text-xl font-bold text-white">
                GestPortail{" "}
                <span className="font-light text-indigo-200">Admin</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            
            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user}</p>
                <p className="text-xs text-indigo-200">{role}</p>
              </div>
              {/* Avatar with initials */}
              <div className="h-10 w-10 rounded-full bg-white text-indigo-700 flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer font-bold text-lg uppercase select-none">
                {user ? getAvatarInitials(user) : <span className="text-lg">👤</span>}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* MODALE AIDE */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-indigo-700">Centre d’aide</h2>
            <ul className="text-sm text-gray-700 space-y-2 list-disc pl-5">
              <li>
                Contact support :{" "}
                <a href="mailto:support@portnet.ma" className="text-indigo-600 underline">
                  support@portnet.ma
                </a>
              </li>
            </ul>
            <div className="text-right mt-6">
              <button
                onClick={() => setShowHelp(false)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-500 transition duration-200"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}