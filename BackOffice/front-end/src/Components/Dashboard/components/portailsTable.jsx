import React, { useState, useEffect } from "react";
import { Search, Eye, Edit, Trash2, AlertCircle, Wand2 } from "lucide-react";
import { useAxiosInstance } from "../hook/useAxiosInstance";
import { PortalSearch } from "./portailSearch_Input";
import axios from "axios";
import { useNavigate } from "react-router-dom";   
import { v4 as uuidv4 } from 'uuid';

export function PortailsTable({ onEdit, onDelete, onUpdate }) {
  const [portails, setPortails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editPortal, setEditPortal] = useState(null);
  const [roles, setRoles] = useState([]);
  const axiosInstance = useAxiosInstance();
  const navigate = useNavigate();

  useEffect(() => {
  const fetchRoles = async () => {
    try {
      const response = await axiosInstance.get('api/roles', { withCredentials: true });
      setRoles(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des rôles:', error);
    }
  };
  fetchRoles();
  }, []);
  // Fonction pour récupérer les portails depuis l'API
  useEffect(() => {
    const fetchPortails = async () => {
      setLoading(true);
        
        await axiosInstance.get("Portail/getAll").then(response =>{
          console.log("Portails récupérés:", response.data);
          setPortails(response.data);
          setLoading(false);
        }).catch(error => {
          throw new Error(`Erreur lors de la récupération des portails: ${error.message}`);
        });
    };

    fetchPortails();
  }, []); // Re-fetch quand refreshTrigger change



  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Filtrer les portails en fonction du terme de recherche
  const filteredPortails = portails.filter(
    portal => portal.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Fonction pour ouvrir la modal avec les détails du portail
  const openDetailsModal = async (portal) => {
      await axiosInstance.get(`Portail/getById/${portal.id}`).then(response => {
         const detailedPortal=response.data;
          setSelectedPortal(detailedPortal);
          console.log("Détails du portail récupérés:", detailedPortal);
      }).catch(error => {
        setSelectedPortal(portal);
      });
    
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
    console.log("Mise à jour du portail: ", updatedData);
      setIsUpdating(true);
      const response = await axiosInstance.post(`/Portail/update/${portalId}`, updatedData).then(response => {
        const updatedPortal = response.data;
        // Mettre à jour le portail dans l'état local
         if (onUpdate) {
          onUpdate(updatedPortal);
        }
        
        return { success: true, data: updatedPortal };
      }).catch(error => {
        const errorText = response.text();
        throw new Error(`Erreur HTTP: ${response.status} - ${errorText}`);
      });
      axiosInstance.get("Portail/getAll").then(response => {
        setPortails(response.data);
        setIsUpdating(false);
      })
      
    
  };

  // Fonction pour supprimer un portail
  const handleDelete = async (portalId) => {
      
      const response = await axiosInstance.delete(`/Portail/${portalId}`).then(response => {
         // Supprimer le portail de l'état local
        setPortails(portails.filter(portal => portal.id !== portalId));
        setConfirmDelete(null);
        if (onDelete) {
          onDelete(portalId);
        }
        // Afficher un message de succès
        alert("Portail supprimé avec succès !");
      }).catch(error => {
         const errorText = response.text();
        throw new Error(`Erreur HTTP: ${response.status} - ${errorText}`);
      });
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
              <h4 className="text-lg font-semibold text-blue-800 mb-2">{portal.name || portal.name}</h4>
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

  // Fonction pour ouvrir la popup d'édition
  const openEditModal = (portal) => {
    setEditPortal(portal);
    setShowEditModal(true);
  };

  // Fonction pour sauvegarder le nom modifié
  const handleSaveEdit = async (updatedPortal) => {
  await handleUpdate(updatedPortal.id, {
    name: updatedPortal.name,
    role: updatedPortal.role, // array of {id}
  });
  setShowEditModal(false);
  setEditPortal(null);
};

  // Popup stylée pour modifier le nom du portail
  function EditPortalModal({ portal, onClose, onSave, roles }) {
  const [name, setName] = useState(portal?.name || portal?.name || "");
  // Initialiser selectedRoles avec les objets rôles complets correspondant aux anciens rôles du portail
  const [selectedRoles, setSelectedRoles] = useState(() => {
    let portalRoles = [];
    if (Array.isArray(portal?.roles)) {
      portalRoles = portal.roles;
    } else if (Array.isArray(portal?.role)) {
      portalRoles = portal.role;
    }
    // Si ce sont des objets avec id, on mappe sur la liste des rôles pour avoir les bons objets
    return roles.filter(r =>
      portalRoles.some(pr =>
        (typeof pr === "object" ? pr.id : pr) === r.id
      )
    );
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Rôles disponibles à ajouter (ceux qui ne sont pas déjà sélectionnés)
  const rolesDisponibles = roles.filter(
    (role) => !selectedRoles.some((r) => r.id === role.id)
  );

  // Ajouter un rôle sélectionné
  const ajouterRole = (roleId) => {
    const role = roles.find((r) => r.id === parseInt(roleId));
    if (role && !selectedRoles.some((r) => r.id === role.id)) {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  // Supprimer un rôle sélectionné
  const supprimerRole = (role) => {
    setSelectedRoles(selectedRoles.filter((r) => r.id !== role.id));
  };

  // Nom d'affichage d'un rôle
  const getNomRole = (role) => role.nom_Role || role.nom_role || role.nom || `Rôle ${role.id}`;

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Le nom du portail ne peut pas être vide.");
      return;
    }
    if (selectedRoles.length === 0) {
      setError("Veuillez sélectionner au moins un rôle.");
      return;
    }
    console.log("Enregistrement du portail:", selectedRoles )
    setLoading(true);
    setError("");
    try {
      // On envoie les rôles sous forme d'array d'objets {id}
      await onSave({
        ...portal,
        name,
        role: selectedRoles.map((r) => ({ id: r.id , nom: getNomRole(r) })),
      });
      onClose();
    } catch (e) {
      setError("Erreur lors de la mise à jour.");
    } finally {
      setLoading(false);
    }
  };

  

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl relative border border-gray-100">
        <button
          className="absolute top-3 right-4 text-gray-400 hover:text-indigo-700 text-2xl font-bold"
          onClick={onClose}
          disabled={loading}
          aria-label="Fermer"
        >
          ×
        </button>
        <h2 className="text-xl font-bold mb-6 text-indigo-700 text-center">Modifier le portail</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau nom</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            value={name}
            onChange={e => { setName(e.target.value); setError(""); }}
            disabled={loading}
            placeholder="Nom du portail"
            autoFocus
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Rôles ayant accès
          </label>
          <div className="relative mb-2">
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
              onChange={(e) => {
                if (e.target.value) {
                  ajouterRole(e.target.value);
                  e.target.value = '';
                }
              }}
              value=""
              disabled={loading}
            >
              <option value="" disabled>Sélectionner des rôles...</option>
              {rolesDisponibles.length > 0 ? (
                rolesDisponibles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {getNomRole(role)}
                  </option>
                ))
              ) : (
                <option value="" disabled>Aucun rôle disponible</option>
              )}
            </select>
          </div>
          <div className="bg-gray-50 rounded-md p-2 min-h-24 border border-gray-200">
            {selectedRoles.length > 0 ? (
              <ul>
                {selectedRoles.map((role, index) => (
                  <li key={index} className="flex justify-between items-center py-1 px-2 mb-1 bg-white rounded border border-gray-200">
                    <div className="flex items-center">
                      <span className="mr-2 text-gray-500">👤</span>
                      <span>{getNomRole(role)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => supprimerRole(role)}
                      className="text-red-500 hover:text-red-700"
                      disabled={loading}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center h-16 text-gray-400">
                <span className="text-lg">👥</span>
                <span className="text-sm mt-1">Aucun rôle ajouté</span>
              </div>
            )}
          </div>
        </div>
        {error && <div className="text-xs text-red-600 mt-1">{error}</div>}
        <div className="flex justify-end gap-3 mt-6">
          <button
            className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
            onClick={onClose}
            disabled={loading}
          >
            Annuler
          </button>
          <button
            className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 font-semibold shadow"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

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
              onClick={() => {const i=uuidv4();
                navigate(`/homepage/assistantAi/${i}`, {
                  state: {
                    portal: portal
                  }
                })}} 
              className="text-purple-600 hover:text-purple-800 transition-colors"
              title="utilisez AI pour modifier le portail"
            >
              <Wand2 size={18} />
            </button>
            <button 
              onClick={() => openDetailsModal(portal)} 
              className="text-blue-600 hover:text-blue-800 transition-colors"
              title="Voir les détails"
            >
              <Eye size={18} />
            </button>
            <button 
              onClick={() => openEditModal(portal)} 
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
      {showEditModal && editPortal && (
  <EditPortalModal
    portal={editPortal}
    onClose={() => { setShowEditModal(false); setEditPortal(null); }}
    onSave={handleSaveEdit}
    roles={roles}
  />
)}
    </div>
  );
}