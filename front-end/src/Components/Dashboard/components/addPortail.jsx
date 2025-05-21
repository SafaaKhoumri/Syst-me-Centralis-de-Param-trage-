import React, { useState, useEffect } from "react";
import { X, Users, User, ChevronDown, AlertCircle, CheckCircle } from 'lucide-react';

export function AddPortail({ action, onSuccess }) {
  
  const [formData, setFormData] = useState({
    nom: '',
    utilisateurs: []
  });
  const [roles, setRoles] = useState([]);
  const [portailsExistants, setPortailsExistants] = useState([]);
  const [nomError, setNomError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0); 

  // Récupérer les rôles et les portails existants au chargement du composant
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Récupération du token depuis sessionStorage
        const token = sessionStorage.getItem('token');
        
        if (!token) {
          setSubmitError("Authentification requise");
          return;
        }
        
        // Récupération des rôles
        const rolesResponse = await fetch('http://localhost:8085/api/roles', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (rolesResponse.ok) {
          const rolesData = await rolesResponse.json();
          console.log("Rôles récupérés:", rolesData);
          setRoles(rolesData);
        } else {
          console.error('Erreur lors de la récupération des rôles');
          setSubmitError("Erreur lors de la récupération des rôles");
        }

        // Récupération des portails existants
        const portailsResponse = await fetch('http://localhost:8085/Portail/getAll', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (portailsResponse.ok) {
          const portailsData = await portailsResponse.json();
          setPortailsExistants(portailsData);
        } else {
          console.error('Erreur lors de la récupération des portails');
        }
      } catch (error) {
        console.error('Erreur réseau:', error);
      }
    };

    fetchData();
  }, [refreshTrigger]);

  const utilisateursDisponibles = roles.filter(
    role => !formData.utilisateurs.some(u => u.id === role.id)
  );

  const handleNomChange = (e) => {
    const nouveauNom = e.target.value;
    setFormData({ ...formData, nom: nouveauNom });
    
    // Vérifier si le nom existe déjà
    if (portailsExistants.some(portail => portail.name && portail.name.toLowerCase() === nouveauNom.toLowerCase()) && nouveauNom !== '') {
      setNomError("Ce nom de portail existe déjà");
    } else {
      setNomError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submit triggered");

    // Réinitialiser les états de soumission
    setSubmitError("");
    setSubmitSuccess(false);
    setIsSubmitting(true);
    
    // Vérifier si le nom est vide
    if (!formData.nom.trim()) {
      setNomError("Le nom du portail est requis");
      setIsSubmitting(false);
      return;
    }
    
    // Vérifier si le nom existe déjà avant de soumettre
    if (portailsExistants.some(portail => portail.name && portail.name.toLowerCase() === formData.nom.toLowerCase())) {
      setNomError("Ce nom de portail existe déjà");
      setIsSubmitting(false);
      return;
    }
    
    // Vérifier s'il y a au moins un rôle sélectionné
    if (formData.utilisateurs.length === 0) {
      setSubmitError("Veuillez sélectionner au moins un rôle");
      setIsSubmitting(false);
      return;
    }
    
    console.log("Données soumises:", formData);
    console.log("Démarrage de la soumission");

    try {
      const token = sessionStorage.getItem('token');
      
      if (!token) {
        setSubmitError("Session expirée. Veuillez vous reconnecter.");
        setIsSubmitting(false);
        return;
      }
      
      // Préparation du payload selon le format attendu par l'API
      const payload = {
        nom: formData.nom,
        role: formData.utilisateurs.map(role => ({
          id: role.id
        }))
      };
      
      console.log("Payload envoyé:", payload);
      
      const response = await fetch('http://localhost:8085/Portail/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      // Attendre la réponse complète avant de continuer
      const responseData = await response.json().catch(() => {
        return { message: "Erreur de parsing de la réponse" };
      });
      
      console.log("Réponse du serveur:", response.status, responseData);
      
      if (response.ok) {
        console.log('Portail ajouté avec succès');
        setSubmitSuccess(true);
        setFormData({ nom: '', utilisateurs: [] });
        
        // Déclencher un rafraîchissement des données
        setRefreshTrigger(prev => prev + 1);
        
        // Notification de succès pendant 2 secondes avant de fermer le modal
        setTimeout(() => {
          if (typeof onSuccess === 'function') {
            onSuccess();
          }
          action(false);
        }, 2000);
      } else {
        console.error('Erreur lors de l\'ajout du portail', responseData);
        setSubmitError(responseData?.message || `Erreur ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Erreur réseau:', error);
      setSubmitError("Erreur réseau: impossible de connecter au serveur");
    } finally {
      setIsSubmitting(false);
      console.log("Fin de la soumission, isSubmitting:", isSubmitting);
    }
  };

  const ajouterUtilisateur = (roleId) => {
    if (!formData.utilisateurs.some(u => u.id === parseInt(roleId))) {
      const role = roles.find(r => r.id === parseInt(roleId));
      if (role) {  // Vérifier que le rôle existe avant de l'ajouter
        setFormData({
          ...formData,
          utilisateurs: [...formData.utilisateurs, role]
        });
      }
    }
  };

  const supprimerUtilisateur = (utilisateur) => {
    setFormData({
      ...formData,
      utilisateurs: formData.utilisateurs.filter(u => u !== utilisateur)
    });
  };

  // Fonction pour obtenir le nom d'affichage d'un rôle
  const getNomRole = (role) => {
    return role.nom_Role || role.nom_role || `Rôle ${role.id}`;
  };

  return (
    <div>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
        {/* Bouton pour ouvrir le modal */}
        <button 
          onClick={() => action(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Ouvrir le formulaire
        </button>

        {/* Overlay du modal */}
        {action && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            {/* Modal */}
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
              {/* En-tête du modal */}
              <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-b">
                <h2 className="text-xl font-semibold text-gray-800">Nouveau portail</h2>
                <button 
                  onClick={() => action(false)}
                  className="text-gray-500 hover:text-gray-700"
                  disabled={isSubmitting}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Corps du formulaire */}
              <form onSubmit={handleSubmit} className="px-6 py-4">
                {/* Champ nom */}
                <div className="mb-4">
                  <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1">
                    Nom
                  </label>
                  <input
                    type="text"
                    id="nom"
                    value={formData.nom}
                    onChange={handleNomChange}
                    className={`w-full px-3 py-2 border ${nomError ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Entrez un nom"
                    required
                    disabled={isSubmitting}
                  />
                  {nomError && (
                    <p className="text-red-500 text-sm mt-1">{nomError}</p>
                  )}
                </div>

                {/* Champ utilisateurs */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rôles ayant accès
                  </label>
                  
                  {/* Liste déroulante des rôles disponibles */}
                  <div className="relative mb-2">
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
                      onChange={(e) => {
                        if (e.target.value) {
                          console.log("Valeur sélectionnée:", e.target.value);
                          ajouterUtilisateur(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      value=""
                      disabled={isSubmitting}
                    >
                      <option value="" disabled>Sélectionner des rôles...</option>
                      {utilisateursDisponibles.length > 0 ? (
                        utilisateursDisponibles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {getNomRole(role)}
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>Aucun rôle disponible</option>
                      )}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <ChevronDown size={16} className="text-gray-500" />
                    </div>
                  </div>

                  {/* Liste des utilisateurs sélectionnés */}
                  <div className="bg-gray-50 rounded-md p-2 min-h-24 border border-gray-200">
                    {formData.utilisateurs.length > 0 ? (
                      <ul>
                        {formData.utilisateurs.map((utilisateur, index) => (
                          <li key={index} className="flex justify-between items-center py-1 px-2 mb-1 bg-white rounded border border-gray-200">
                            <div className="flex items-center">
                              <User size={16} className="text-gray-500 mr-2" />
                              <span>{getNomRole(utilisateur)}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => supprimerUtilisateur(utilisateur)}
                              className="text-red-500 hover:text-red-700"
                              disabled={isSubmitting}
                            >
                              <X size={16} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-16 text-gray-400">
                        <Users size={24} />
                        <span className="text-sm mt-1">Aucun rôle ajouté</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Message de succès */}
                {submitSuccess && (
                  <div className="flex items-center p-2 mb-4 bg-green-50 text-green-600 rounded-md">
                    <CheckCircle size={16} className="mr-2" />
                    <span className="text-sm">Portail ajouté avec succès</span>
                  </div>
                )}

                {/* Message d'erreur du formulaire */}
                {submitError && (
                  <div className="flex items-center p-2 mb-4 bg-red-50 text-red-600 rounded-md">
                    <AlertCircle size={16} className="mr-2" />
                    <span className="text-sm">{submitError}</span>
                  </div>
                )}

                {/* Boutons d'action */}
                <div className="flex justify-end space-x-2 mt-6">
                  <button
                    type="button"
                    onClick={() => action(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    disabled={isSubmitting}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-2 ${isSubmitting ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-md transition-colors flex items-center justify-center`}
                    disabled={!!nomError || isSubmitting}
                  >
                    {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}