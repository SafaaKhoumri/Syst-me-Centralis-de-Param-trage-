import React, { useState } from 'react';

const LoginPage = () => {
  // État pour stocker les valeurs des champs
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  // État pour les messages d'erreur
  const [errors, setErrors] = useState({});
  
  // État pour indiquer si le formulaire est en cours de soumission
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // URL du logo PORTNET
  const logoUrl = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZj_yV3s3KzeIOyzUnGWC4oQwcP4wJhYuQqA&s";

  // Fonction pour gérer les changements dans les champs du formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Validation du formulaire
  const validateForm = () => {
    let tempErrors = {};
    
    if (!formData.email) {
      tempErrors.email = "L'identifiant est requis";
    }
    
    if (!formData.password) {
      tempErrors.password = "Le mot de passe est requis";
    }
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Fonction pour gérer la soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Vérifier si le formulaire est valide
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        // Simulation d'une requête API
        console.log('Tentative de connexion avec:', formData);
        
        // Ici, vous pourriez appeler votre API pour l'authentification
        // const response = await loginApi(formData);
        
        // Simuler un délai de réponse
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Redirection après connexion réussie
        // window.location.href = '/dashboard';
      } catch (error) {
        console.error('Erreur de connexion:', error);
        setErrors({ submit: 'Identifiants incorrects. Veuillez réessayer.' });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* En-tête avec le logo */}
          <div className="bg-white px-6 py-8 text-center border-b border-gray-200">
            <img 
              src={logoUrl}
              alt="PORTNET - Guichet Unique National des Procédures du Commerce Extérieur" 
              className="h-16 mx-auto mb-2"
            />
            <p className="text-xs text-gray-500 mt-2">Guichet Unique National des Procédures du Commerce Extérieur</p>
          </div>
          
          {/* Formulaire de connexion */}
          <div className="px-8 py-6">
            <h2 className="text-xl font-semibold text-center text-gray-800 mb-6">Accès à votre espace</h2>
            
            <form onSubmit={handleSubmit}>
              {errors.submit && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
                  {errors.submit}
                </div>
              )}
              
              <div className="mb-4">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Identifiant
                </label>
                <input
                  id="email"
                  name="email"
                  type="text"
                  autoComplete="username"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border ${errors.email ? 'border-red-300' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-800 focus:border-blue-800`}
                  placeholder="Votre identifiant"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>
              
              <div className="mb-6">
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Mot de passe
                  </label>
                  <a href="#" className="text-xs font-medium text-blue-800 hover:text-blue-700">
                    Mot de passe oublié?
                  </a>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border ${errors.password ? 'border-red-300' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-1 focus:ring-blue-800 focus:border-blue-800`}
                  placeholder="Votre mot de passe"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                )}
              </div>
              
              <div className="flex items-center mb-6">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-800 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Se souvenir de moi
                </label>
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-800 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Connexion en cours...' : 'Connexion'}
              </button>
            </form>
          </div>
          
          {/* Pied de page */}
          <div className="px-8 py-4 bg-gray-50 border-t border-gray-200">
            <div className="text-center">
              <p className="text-xs text-gray-600">
                Nouveau sur PORTNET?{' '}
                <a href="#" className="font-medium text-blue-800 hover:text-blue-700">
                  Créer un compte
                </a>
              </p>
            </div>
          </div>
        </div>
        
        {/* Mention de copyright */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} PORTNET S.A. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;