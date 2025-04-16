import React from "react";

export function Logout() {
  const handleLogout = () => {
    // Logique de déconnexion - à remplacer par votre véritable logique
    alert("Déconnexion en cours...");
    // Normalement, redirection vers la page de connexion
    // window.location.href = "/login";
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Déconnexion</h2>
          <p className="text-gray-600 mt-2">Êtes-vous sûr de vouloir vous déconnecter ?</p>
        </div>
        
        <div className="flex justify-center space-x-4">
          <button 
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded"
            onClick={() => window.history.back()}
          >
            Annuler
          </button>
          <button 
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
            onClick={handleLogout}
          >
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}