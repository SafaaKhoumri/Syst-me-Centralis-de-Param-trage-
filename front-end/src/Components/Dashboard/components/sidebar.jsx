
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSidebar } from "./SidebarContext";

export function Sidebar() {
  const { sidebarOpen } = useSidebar();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  
  // Classe conditionnelle pour montrer/cacher le sidebar
  const sidebarClass = sidebarOpen 
    ? "translate-x-0" 
    : "-translate-x-full";
  
  const handleLogout = () => {
    // Logique de déconnexion - à remplacer par votre véritable logique
    alert("Déconnexion en cours...");
    
    // Redirection vers la page de connexion
    window.location.href = "/";
    
    setShowLogoutConfirm(false);
  };

  return (
    <>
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
              <button 
                className="flex items-center py-2 px-4 rounded hover:bg-indigo-600 mt-2 w-full text-left"
                onClick={() => setShowLogoutConfirm(true)}
              >
                ⛓️‍💥 Déconnexion
              </button>
            </ul>
          </div>
        </nav>
      </aside>

      {/* Modal de confirmation de déconnexion */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirmation</h3>
            <p className="text-gray-600 mb-6">Êtes-vous sûr de vouloir vous déconnecter ?</p>
            <div className="flex justify-end space-x-3">
              <button
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Annuler
              </button>
              <button
                className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded"
                onClick={handleLogout}
              >
                Déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}