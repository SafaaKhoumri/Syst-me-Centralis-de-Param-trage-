import React, { useState, useEffect } from "react";
import { X, Users, User } from 'lucide-react';

export function AddPortail({ action }) {
  const [formData, setFormData] = useState({
    nom: '',
    utilisateurs: []
  });

  const [roles, setRoles] = useState([]);
  const [portailsExistants, setPortailsExistants] = useState([]);
  const [nomError, setNomError] = useState("");

  // Récupérer les rôles et les portails existants au chargement du composant
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Récupération des rôles
        const rolesResponse = await fetch('http://localhost:8085/api/roles');
        if (rolesResponse.ok) {
          const rolesData = await rolesResponse.json();
          setRoles(rolesData);
        } else {
          console.error('Erreur lors de la récupération des rôles');
        }

        // Récupération des portails existants
        const portailsResponse = await fetch('http://localhost:8085/Portail/getAll');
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
  }, []);

  const utilisateursDisponibles = roles.filter(
    role => !formData.utilisateurs.some(u => u.id == role.id)
  );

  const handleNomChange = (e) => {
    const nouveauNom = e.target.value;
    setFormData({ ...formData, nom: nouveauNom });
    
    // Vérifier si le nom existe déjà
    if (portailsExistants.some(portail => portail.nom.toLowerCase() === nouveauNom.toLowerCase()) && nouveauNom !== '') {
      setNomError("Ce nom de portail existe déjà");
    } else {
      setNomError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Vérifier si le nom existe déjà avant de soumettre
    if (portailsExistants.some(portail => portail.nom.toLowerCase() === formData.nom.toLowerCase())) {
      setNomError("Ce nom de portail existe déjà");
      return;
    }
    
    console.log("Données soumises:", formData);

    try {
      const response = await fetch('http://localhost:8085/Portail/add', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    nom: formData.nom,
    role: formData.utilisateurs // ça correspond aux rôles sélectionnés
  }),
});


      if (response.ok) {
        console.log('Portail ajouté avec succès');
        setFormData({ nom: '', utilisateurs: [] });
        action(false);
      } else {
        console.error('Erreur lors de l\'ajout du portail');
      }
    } catch (error) {
      console.error('Erreur réseau:', error);
    }
  };

  const ajouterUtilisateur = (roleId) => {
    if (!formData.utilisateurs.some(u => u.id == roleId)) {
      const role = roles.find(r => r.id == roleId);
      setFormData({
        ...formData,
        utilisateurs: [...formData.utilisateurs, role]
      });
    }
  };

  const supprimerUtilisateur = (utilisateur) => {
    setFormData({
      ...formData,
      utilisateurs: formData.utilisateurs.filter(u => u !== utilisateur)
    });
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
                <h2 className="text-xl font-semibold text-gray-800">Nouveau formulaire</h2>
                <button 
                  onClick={() => action(false)}
                  className="text-gray-500 hover:text-gray-700"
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
                          ajouterUtilisateur(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      value=""
                    >
                      <option value="" disabled>Sélectionner des rôles...</option>
                      {utilisateursDisponibles.map((role) => (
                        <option key={role.id} value={role.id}>{role.nom_role}</option>
                      ))}
                    </select>
                  </div>

                  {/* Liste des utilisateurs sélectionnés */}
                  <div className="bg-gray-50 rounded-md p-2 min-h-24 border border-gray-200">
                    {formData.utilisateurs.length > 0 ? (
                      <ul>
                        {formData.utilisateurs.map((utilisateur, index) => (
                          <li key={index} className="flex justify-between items-center py-1 px-2 mb-1 bg-white rounded border border-gray-200">
                            <div className="flex items-center">
                              <User size={16} className="text-gray-500 mr-2" />
                              <span>{utilisateur.nom_role}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => supprimerUtilisateur(utilisateur)}
                              className="text-red-500 hover:text-red-700"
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

                {/* Boutons d'action */}
                <div className="flex justify-end space-x-2 mt-6">
                  <button
                    type="button"
                    onClick={() => action(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    disabled={!!nomError}
                  >
                    Enregistrer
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