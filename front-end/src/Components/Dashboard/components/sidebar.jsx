import React from "react";
import { NavItem } from "./navItem";
import { Link, useNavigate } from 'react-router-dom';
export function Sidebar({ activeSection, onNavigate }) {
  const navigate = useNavigate();

  return (
    <aside className="bg-gray-800 text-white w-64 p-6 fixed top-16 bottom-0 left-0 overflow-y-auto">
      <nav>
        <div className="mb-8">
          <h2 className="text-lg font-medium mb-4">Gestion</h2>
          <ul>
          <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/dashboard">📈 Tableau de bord</Link>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-medium mb-4">Configuration</h2>
          <ul>
            <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/journal">🗂️ Journal d'activité</Link>
          </ul>
          <ul>
          <Link style={{  margin :' 10px ' , marginLeft : '0px' }} className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/logout">⛓️‍💥 deconnection</Link>
          </ul>
        </div>
      </nav>
    </aside>
  );
}
