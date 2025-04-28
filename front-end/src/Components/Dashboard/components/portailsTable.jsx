import React, { useState, useEffect } from "react";

export function PortailsTable() {
  const [portails, setPortails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPortails = async () => {
      try {
        const response = await fetch("http://localhost:8085/api/portails");
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        const data = await response.json();
        setPortails(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchPortails();
  }, []);

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Ligne du tableau des portails
  function PortalRow({ portal }) {
    return (
      <tr>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.id}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.nom}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.role && portal.role.map((role, index) => (
            <span key={index} className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 mr-1">
              {role.nom}
            </span>
          ))}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.groupMenu ? portal.groupMenu.length : 0}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.utilisateur ? portal.utilisateur.nom : "N/A"}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.date_creation ? formatDate(portal.date_creation) : "N/A"}
        </td>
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

  if (loading) {
    return <div className="p-4 text-center">Chargement des portails...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-600">Erreur: {error}</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-medium">Liste des Portails</h3>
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
            {portails.length > 0 ? (
              portails.map((portal) => <PortalRow key={portal.id} portal={portal} />)
            ) : (
              <tr>
                <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                  Aucun portail trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}