import React from "react";

// En-tête du tableau de bord
export function DashboardHeader() {
    return (
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4">Gestion des Portails</h1>
        <div className="flex justify-between items-center">
          <p className="text-gray-600">Vue d'ensemble des portails et menus disponibles.</p>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center">
            <span className="mr-2">+</span>
            Nouveau Portail
          </button>
        </div>
      </div>
    );
  }