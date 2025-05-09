import React, { useState, useEffect } from "react";
import { PortalSearch } from "./portailSearch_Input";

export function PortailsTable() {
  //const [portails, setPortails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [portail1, setPortail1] = useState([
    { id: 1, name: "Portail RH", roles: ["RH", "Admin"], menus: 5, createdBy: "Admin Système", date: "10/04/2025" },
    { id: 2, name: "Portail Fitnance", roles: ["Finance", "Admin"], menus: 7, createdBy: "Admin Finance", date: "08/04/2025" },
    { id: 3, name: "Portail IT", roles: ["IT", "Technicien"], menus: 8, createdBy: "Admin Système", date: "12/04/2025" },
  ])

  const [portails,setPortails] = useState([]);

 /* useEffect(() => {
    const fetchPortails = async () => {
      try {
        const response = await get("http://localhost:8085/Portail/getAll/");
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
  }, []);*/

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Fonction pour ouvrir la modal avec les détails du portail
  const openDetailsModal = (portal) => {
    setSelectedPortal(portal);
    setShowModal(true);
  };

  useEffect(() => {
    setPortails(portail1);
  },[]);

  useEffect(() => {
   
    if(searchTerm && portail1.some(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))) {
      setPortails(portail1.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())));
      console.log("searchTerm : ", searchTerm);
    }else if(!searchTerm) {
      setPortails(portail1);
    }else {
      setPortails([]);
    }
    },[searchTerm]);
  

  // Composant Modal pour afficher les détails
  const DetailsModal = ({ portal, onClose }) => {
    if (!portal) return null;
    
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
        <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-t-lg px-6 py-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">Détails du Portail</h3>
              <button 
                onClick={onClose}
                className="text-white hover:text-gray-200 focus:outline-none"
              >
                ✕
              </button>
            </div>
          </div>
          
          <div className="px-6 py-4">
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <h4 className="text-lg font-semibold text-blue-800 mb-2">{portal.name}</h4>
              <p className="text-sm text-gray-600">ID: {portal.id}</p>
              <p className="text-sm text-gray-600">Créé le: {formatDate(portal.date_creation)}</p>
              <p className="text-sm text-gray-600">
                Créé par: {portal.utilisateur ? portal.utilisateur.nom : "Non spécifié"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-800 mb-2">Rôles associés</h5>
                <div className="flex flex-wrap gap-2">
                  {portal.role && portal.role.length > 0 ? (
                    portal.role.map((role, index) => (
                      <span key={index} className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                        {role.nom}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500">Aucun rôle associé</span>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-800 mb-2">Menus disponibles</h5>
                <div className="space-y-2">
                  {portal.groupMenu && portal.groupMenu.length > 0 ? (
                    portal.groupMenu.map((menu, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span>{menu.nom || `Menu ${index + 1}`}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-500">Aucun menu disponible</span>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 px-6 py-3 rounded-b-lg flex justify-end">
            <button
              onClick={onClose}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition duration-300"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Ligne du tableau des portails
  function PortalRow({ portal }) {
    return (
      <tr className="hover:bg-gray-50 transition duration-150">
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.id}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{portal.name}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-medium">
            {portal.roles ? portal.roles.length : 0}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 font-medium">
            {portal.menus}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.createdBy ? portal.createdBy: "N/A"}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.date ? formatDate(portal.date) : "N/A"}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <div className="flex space-x-2">
            <button className="text-blue-600 hover:text-blue-800">👁️</button>
            <button className="text-green-600 hover:text-green-800">✏️</button>
            <button className="text-red-600 hover:text-red-800">🗑️</button>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <button 
            onClick={() => openDetailsModal(portal)}
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-4 py-2 rounded-md hover:from-blue-600 hover:to-blue-800 transition duration-300 shadow-md"
          >
            Détails
          </button>
        </td>
      </tr>
    );
  }

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center bg-red-50 rounded-lg border border-red-200 text-red-600">
        <p className="font-medium">Erreur de chargement</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <h3 className="text-xl font-bold text-gray-800">Liste des Portails</h3>
        <PortalSearch  searchTerm={searchTerm} onSearchChange={setSearchTerm} />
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Détails</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {portails.length > 0 ? (
              portails.map((portal) => <PortalRow key={portal.id} portal={portal} />)
            ) : (
              <tr>
                <td colSpan="8" className="px-6 py-8 text-center text-sm text-gray-500">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 14h.01M19 21H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2z"></path>
                    </svg>
                    <p className="font-medium">Aucun portail trouvé</p>
                    <p className="text-gray-400 text-sm mt-1">Ajoutez un nouveau portail pour commencer</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {showModal && <DetailsModal portal={selectedPortal} onClose={() => setShowModal(false)} />}
    </div>
  );
}