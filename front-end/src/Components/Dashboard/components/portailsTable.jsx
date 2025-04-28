import React, { useCallback, useMemo, useState } from "react";
import { PortalSearch } from "./portailSearch_Input";
// Tableau des portails
export function PortailsTable() {
  const [searchTerm, setSearchTerm] = useState('');
    const portals = [
      { id: 1, name: "Portail RH", roles: ["RH", "Admin"], menus: 5, createdBy: "Admin Système", date: "10/04/2025" },
      { id: 2, name: "Portail Finance", roles: ["Finance", "Admin"], menus: 7, createdBy: "Admin Finance", date: "08/04/2025" },
      { id: 3, name: "Portail IT", roles: ["IT", "Technicien"], menus: 8, createdBy: "Admin Système", date: "12/04/2025" },
    ];

    // Filter portals based on search term
  const filteredPortals = useMemo(() => {
    if (!searchTerm) return portals;
    
    const lowerCaseSearch = searchTerm.toLowerCase();
    return portals.filter(portal => 
      portal.name.toLowerCase().includes(lowerCaseSearch) ||
      portal.roles.some(role => role.toLowerCase().includes(lowerCaseSearch)) ||
      portal.createdBy.toLowerCase().includes(lowerCaseSearch)||
      portal.date.toLowerCase().includes(lowerCaseSearch)
    );
  }, [portals, searchTerm]);

    // Ligne du tableau des portails
    function PortalRow({ portal }) {
    return (
      <tr>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.id}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.name}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.roles.map((role, index) => (
            <span key={index} className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 mr-1">
              {role}
            </span>
          ))}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.menus}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.createdBy}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.date}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <div className="flex space-x-2">
            <button className="text-blue-600 hover:text-blue-800">👁️</button>
            <button className="text-green-600 hover:text-green-800">✏️</button>
            <button className="text-red-600 hover:text-red-800">🗑️</button>
          </div>
        </td>
      </tr>
    );
  }
  
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-medium">Liste des Portails</h3>
          <div className="w-64 transition-all duration-300 ease-in-out hover:w-72">
          <PortalSearch 
            searchTerm={searchTerm} 
            onSearchChange={setSearchTerm} 
          />
        </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôles</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Menus</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Créé par</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date création</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPortals.length != 0 ? 
                (filteredPortals.map((portail) => (
                  <PortalRow key={portail.id} portal={portail} />
                ))) : filteredPortals.length == 0 ? 
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-sm text-gray-500 text-center">
                    Aucun portail trouvé
                  </td>
                </tr> 
                :
                (portals.map((portal) => (
                  <PortalRow key={portal.id} portal={portal} />
                )))
            }
              
            </tbody>
          </table>
        </div>
      </div>
    );
  }