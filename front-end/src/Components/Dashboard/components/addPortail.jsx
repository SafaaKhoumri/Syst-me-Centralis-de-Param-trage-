import React from "react";
import { X, Users, User, Plus } from 'lucide-react';
import { useState } from 'react';

export function AddPortail({action}) {
    const [formData, setFormData] = useState({
        nom: '',
        utilisateurs: []
      });

      
      // Liste fictive d'utilisateurs pour la démonstration
      const utilisateursSuggeres = [
        { id:1 , nom: "utilisateur1" },
        { id:2 , nom: "utilisateur2" },
        { id:3 , nom: "utilisateur3" },
        
      ];

      const utilisateursDisponibles = utilisateursSuggeres.filter(
        user => !formData.utilisateurs.some(u=> u.id ==user.id)
      );
    
    
      const handleSubmit = (e) => {
        e.preventDefault();
        // Traitement des données du formulaire
        console.log("Données soumises:", formData);
        // Réinitialiser le formulaire et fermer le modal
        setFormData({ nom: '', utilisateurs: [] });
        action(false);
      };
    
      const ajouterUtilisateur = (userid) => {
        if (!formData.utilisateurs.some(u => u.id == userid)) {
            const user = utilisateursSuggeres.find(u => u.id == userid)
          setFormData({
            ...formData,
            utilisateurs: [...formData.utilisateurs, user]
          });
        
        }
      };
    
      const supprimerUtilisateur = (utilisateur) => {
        setFormData({
          ...formData,
          utilisateurs: formData.utilisateurs.filter(u => u !== utilisateur)
        });
      };



      return(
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
                  onChange={(e) => setFormData({...formData, nom: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Entrez un nom"
                  required
                />
              </div>

              {/* Champ utilisateurs */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Utilisateurs ayant accès
                </label>
                
                {/* Liste déroulante des utilisateurs disponibles */}
                <div className="relative mb-2">
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
                    onChange={(e) => {
                      if (e.target.value) {
                        console.log(e.target.value);
                        ajouterUtilisateur(e.target.value);
                        e.target.value = ''; // Réinitialiser la sélection
                      }
                    }}
                    value=""
                  >
                    <option value="" disabled>Sélectionner des utilisateurs...</option>
                    {utilisateursDisponibles.map((user, index) => (
                      <option key={index} value={user.id}>{user.nom}</option>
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
                            <span>{utilisateur.nom}</span>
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
                      <span className="text-sm mt-1">Aucun utilisateur ajouté</span>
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
      )

}