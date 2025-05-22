import React, { useState, useEffect } from "react";
import { Search, Eye, Edit, Trash2, AlertCircle } from "lucide-react";

export function PortailsTable({ refreshTrigger, onEdit, onDelete, onUpdate }) {
  const [portails, setPortails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Fonction pour récupérer les portails depuis l'API
  useEffect(() => {
    const fetchPortails = async () => {
      setLoading(true);
      try {
        // Récupérer le token depuis le sessionStorage (cohérence avec LoginPage)
        const token = sessionStorage.getItem('token');
        
        if (!token) {
          throw new Error('Authentification requise');
        }
        
        const response = await fetch("http://localhost:8085/Portail/getAll", {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        setPortails(data);
      } catch (err) {
        setError(err.message);
        console.error("Erreur lors de la récupération des portails:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPortails();
  }, [refreshTrigger]); // Re-fetch quand refreshTrigger change

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Filtrer les portails en fonction du terme de recherche
  const filteredPortails = portails.filter(
    portal => portal.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Fonction pour ouvrir la modal avec les détails du portail
  const openDetailsModal = async (portal) => {
    try {
      const token = sessionStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8085/Portail/getById/${portal.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const detailedPortal = await response.json();
        setSelectedPortal(detailedPortal);
      } else {
        setSelectedPortal(portal);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des détails du portail:", error);
      setSelectedPortal(portal);
    }
    setShowModal(true);
  };

  // Fonction pour gérer l'édition d'un portail
  const handleEdit = (portal) => {
    if (onEdit) {
      onEdit(portal);
    } else {
      console.warn("Fonction onEdit non fournie au composant PortailsTable");
    }
  };

  // Fonction pour mettre à jour un portail
  const handleUpdate = async (portalId, updatedData) => {
    setIsUpdating(true);
    try {
      const token = sessionStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8085/Portail/update/${portalId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      });
      
      if (response.ok) {
        const updatedPortal = await response.json();
        
        // Mettre à jour le portail dans l'état local
        setPortails(portails.map(portal => 
          portal.id === portalId 
            ? { ...portal, name: updatedPortal.nom, roles: updatedPortal.role }
            : portal
        ));
        
        // Notifier le parent si la fonction onUpdate est fournie
        if (onUpdate) {
          onUpdate(updatedPortal);
        }
        
        return { success: true, data: updatedPortal };
      } else {
        const errorText = await response.text();
        throw new Error(`Erreur HTTP: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du portail:", error);
      return { success: false, error: error.message };
    } finally {
      setIsUpdating(false);
    }
  };

  // Fonction pour supprimer un portail
  const handleDelete = async (portalId) => {
    try {
      const token = sessionStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8085/Portail/${portalId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        // Supprimer le portail de l'état local
        setPortails(portails.filter(portal => portal.id !== portalId));
        setConfirmDelete(null);
        
        // Notifier le parent si la fonction onDelete est fournie
        if (onDelete) {
          onDelete(portalId);
        }
        
        // Afficher un message de succès
        alert("Portail supprimé avec succès !");
      } else {
        const errorText = await response.text();
        throw new Error(`Erreur HTTP: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression du portail:", error);
      alert(`Erreur lors de la suppression du portail: ${error.message}`);
    }
  };

  // Composant de recherche
  const PortalSearch = ({ searchTerm, onSearchChange }) => {
    return (
      <div className="mt-3 relative">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Rechercher un portail..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
    );
  };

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
              <h4 className="text-lg font-semibold text-blue-800 mb-2">{portal.nom || portal.name}</h4>
              <p className="text-sm text-gray-600">ID: {portal.id}</p>
              <p className="text-sm text-gray-600">Créé le: {formatDate(portal.date_creation || portal.date)}</p>
              <p className="text-sm text-gray-600">
                Créé par: {portal.utilisateur?.fullname || portal.createdBy || "Non spécifié"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-800 mb-2">Rôles associés</h5>
                <div className="flex flex-wrap gap-2">
                  {portal.role && portal.role.length > 0 ? (
                    Array.isArray(portal.role) ? (
                      portal.role.map((role, index) => (
                        <span key={index} className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                          {typeof role === 'string' ? role : (role.nom_role || role.nom || 'Rôle')}
                        </span>
                      ))
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                        {portal.role} rôle(s)
                      </span>
                    )
                  ) : portal.roles && portal.roles.length > 0 ? (
                    Array.isArray(portal.roles) ? (
                      portal.roles.map((role, index) => (
                        <span key={index} className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                          {typeof role === 'string' ? role : (role.nom_role || role.nom || 'Rôle')}
                        </span>
                      ))
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                        {portal.roles} rôle(s)
                      </span>
                    )
                  ) : (
                    <span className="text-gray-500">Aucun rôle associé</span>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-800 mb-2">Menus disponibles</h5>
                <div className="space-y-2">
                  {portal.menus ? (
                    typeof portal.menus === 'number' ? (
                      <div className="flex items-center">
                        <span className="w-6 h-6 flex items-center justify-center bg-green-500 text-white rounded-full mr-2">{portal.menus}</span>
                        <span>menus disponibles</span>
                      </div>
                    ) : (
                      Array.isArray(portal.menus) && portal.menus.map((menu, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          <span>{menu.nom || menu.title || `Menu ${index + 1}`}</span>
                        </div>
                      ))
                    )
                  ) : (
                    <span className="text-gray-500">Aucun menu disponible</span>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 px-6 py-3 rounded-b-lg flex justify-end space-x-3">
            <button
              onClick={() => {
                onClose();
                handleEdit(portal);
              }}
              className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition duration-300"
              disabled={isUpdating}
            >
              {isUpdating ? 'Mise à jour...' : 'Modifier'}
            </button>
            <button
              onClick={onClose}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition duration-300"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modal de confirmation de suppression
  const DeleteConfirmationModal = ({ portal, onCancel, onConfirm }) => {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirm = async () => {
      setIsDeleting(true);
      await onConfirm();
      setIsDeleting(false);
    };

    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
          <div className="flex items-center justify-center text-red-500 mb-4">
            <AlertCircle size={48} />
          </div>
          <h3 className="text-lg font-bold text-center text-gray-800 mb-2">Confirmer la suppression</h3>
          <p className="text-center text-gray-600 mb-6">
            Êtes-vous sûr de vouloir supprimer le portail "{portal.name}" ?
            Cette action est irréversible.
          </p>
          <div className="flex justify-center space-x-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition duration-300"
              disabled={isDeleting}
            >
              Annuler
            </button>
            <button
              onClick={handleConfirm}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-300"
              disabled={isDeleting}
            >
              {isDeleting ? 'Suppression...' : 'Supprimer'}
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
            {Array.isArray(portal.roles) ? portal.roles.length : 
             (typeof portal.roles === 'number' ? portal.roles : 0)}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 font-medium">
            {Array.isArray(portal.menus)
              ? portal.menus.length
              : typeof portal.menus === 'number'
              ? portal.menus
              : 0}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {portal.createdBy || "N/A"}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {formatDate(portal.date)}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          <div className="flex space-x-2">
            <button 
              onClick={() => openDetailsModal(portal)} 
              className="text-blue-600 hover:text-blue-800 transition-colors"
              title="Voir les détails"
            >
              <Eye size={18} />
            </button>
            <button 
              onClick={() => handleEdit(portal)} 
              className="text-green-600 hover:text-green-800 transition-colors"
              title="Modifier"
            >
              <Edit size={18} />
            </button>
            <button 
              onClick={() => setConfirmDelete(portal)} 
              className="text-red-600 hover:text-red-800 transition-colors"
              title="Supprimer"
            >
              <Trash2 size={18} />
            </button>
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
        {error === 'Authentification requise' && (
          <button 
            onClick={() => window.location.href = '/login'} 
            className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Se connecter
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-800">Liste des Portails</h3>
          <div className="flex space-x-2">
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center">
              Total: {filteredPortails.length}
            </span>
          </div>
        </div>
        <PortalSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />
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
            {filteredPortails.length > 0 ? (
              filteredPortails.map((portal) => <PortalRow key={portal.id} portal={portal} />)
            ) : (
              <tr>
                <td colSpan="8" className="px-6 py-8 text-center text-sm text-gray-500">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 14h.01M19 21H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2z"></path>
                    </svg>
                    <p className="font-medium">Aucun portail trouvé</p>
                    <p className="text-gray-400 text-sm mt-1">
                      {searchTerm ? 'Aucun résultat pour cette recherche' : 'Ajoutez un nouveau portail pour commencer'}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {showModal && <DetailsModal portal={selectedPortal} onClose={() => setShowModal(false)} />}
      {confirmDelete && (
        <DeleteConfirmationModal 
          portal={confirmDelete} 
          onCancel={() => setConfirmDelete(null)} 
          onConfirm={() => handleDelete(confirmDelete.id)} 
        />
      )}
    </div>
  );
}