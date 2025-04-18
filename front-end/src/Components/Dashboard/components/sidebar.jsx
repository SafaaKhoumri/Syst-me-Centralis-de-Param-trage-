import React from "react";
import { Link } from "react-router-dom";
import { useSidebar } from "./SidebarContext";

// Composant Sidebar modifié
export function Sidebar() {
  const { sidebarOpen } = useSidebar();
  
  // Classe conditionnelle pour montrer/cacher le sidebar
  const sidebarClass = sidebarOpen 
    ? "translate-x-0" 
    : "-translate-x-full";
  
  return (
    <aside className={`bg-gray-800 text-white w-64 p-6 fixed top-16 bottom-0 left-0 overflow-y-auto transition-transform duration-300 ease-in-out ${sidebarClass}`}>
      <nav>
        <div className="mb-8">
          <h2 className="text-lg font-medium mb-4">Gestion</h2>
          <ul>
            <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/dashboard">
              📈 Tableau de bord
            </Link>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-medium mb-4">Configuration</h2>
          <ul>
            <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/journal">
              🗂️ Journal d'activité
            </Link>
          </ul>
          <ul>
            <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600 mt-2" to="/logout">
              ⛓️‍💥 Déconnexion
            </Link>
          </ul>
        </div>
      </nav>
    </aside>
  );
}