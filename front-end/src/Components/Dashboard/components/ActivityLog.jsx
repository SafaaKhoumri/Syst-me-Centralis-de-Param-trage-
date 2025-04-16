import React, { useState } from "react";

export function ActivityLog() {
  // État pour simuler les données du journal d'activité
  const [activityLogs] = useState([
    {
      id: 1,
      date: "16/04/2025",
      time: "14:32",
      user: "admin@example.com",
      action: "Modification",
      target: "Portail Principal",
      details: "Changement du titre et de la description"
    },
    {
      id: 2,
      date: "15/04/2025",
      time: "09:45",
      user: "moderator@example.com",
      action: "Création",
      target: "Menu Services",
      details: "Ajout d'un nouveau menu"
    },
    {
      id: 3, 
      date: "14/04/2025",
      time: "16:20",
      user: "admin@example.com",
      action: "Suppression",
      target: "Portail Secondaire",
      details: "Suppression du portail obsolète"
    },
    {
      id: 4,
      date: "13/04/2025",
      time: "11:15",
      user: "editor@example.com",
      action: "Modification",
      target: "Menu Actualités",
      details: "Mise à jour des liens et des catégories"
    },
    {
      id: 5,
      date: "12/04/2025",
      time: "10:30",
      user: "admin@example.com",
      action: "Configuration",
      target: "Système",
      details: "Mise à jour des paramètres généraux"
    }
  ]);

  // Options pour les filtres
  const actionTypes = ["Tous", "Création", "Modification", "Suppression", "Configuration"];
  const [selectedAction, setSelectedAction] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState("");

  // Filtrage des logs
  const filteredLogs = activityLogs.filter(log => {
    return (selectedAction === "Tous" || log.action === selectedAction) &&
      (searchTerm === "" || 
       log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
       log.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
       log.details.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Journal d'activité</h1>
      
      <div className="flex justify-between mb-6">
        <div className="flex gap-4">
          <div>
            <label htmlFor="actionFilter" className="block text-sm font-medium text-gray-700 mb-1">
              Filtrer par action
            </label>
            <select
              id="actionFilter"
              className="border rounded-md px-3 py-2 w-40"
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
            >
              {actionTypes.map(action => (
                <option key={action} value={action}>{action}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="searchInput" className="block text-sm font-medium text-gray-700 mb-1">
              Rechercher
            </label>
            <input
              id="searchInput"
              type="text"
              className="border rounded-md px-3 py-2 w-64"
              placeholder="Rechercher par utilisateur, cible, détails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div>
          <label className="opacity-0 block text-sm font-medium text-gray-700 mb-1">
            Actions
          </label>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-md"
            onClick={() => {/* Fonction pour exporter les logs */}}
          >
            Exporter
          </button>
        </div>
      </div>
      
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date / Heure
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Utilisateur
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cible
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Détails
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredLogs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{log.date}</div>
                  <div className="text-sm text-gray-500">{log.time}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{log.user}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                    ${log.action === 'Création' ? 'bg-green-100 text-green-800' : ''}
                    ${log.action === 'Modification' ? 'bg-yellow-100 text-yellow-800' : ''}
                    ${log.action === 'Suppression' ? 'bg-red-100 text-red-800' : ''}
                    ${log.action === 'Configuration' ? 'bg-blue-100 text-blue-800' : ''}
                  `}>
                    {log.action}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {log.target}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {log.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}