import React, { useState } from 'react';
import background from "../../../images/bachground2.jpg";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const logoUrl = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZj_yV3s3KzeIOyzUnGWC4oQwcP4wJhYuQqA&s";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        console.log('Tentative de connexion avec:', formData);
        
        // Make sure we're sending the data as a JSON object with explicit headers
        const response = await axios.post('http://localhost:8085/auth/authenticate', 
          formData,
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );
        
        // Store the token
        sessionStorage.setItem('token', response.data.access_token);
        
        // Store user information based on backend response
        // D'après le fichier DataLoader.java, nous savons que les utilisateurs ont un attribut "fullname"
        if (response.data.user) {
          sessionStorage.setItem('userName', response.data.user.fullname || response.data.user.name || response.data.user.fullName);
          sessionStorage.setItem('userRole', response.data.user.role || 'Utilisateur');
        } else {
          // If no user object is returned, extract username from email
          const emailUsername = formData.email.split('@')[0]; // Get only the part before @
          sessionStorage.setItem('userName', emailUsername);
          sessionStorage.setItem('userRole', 'Utilisateur');
        }
        
        console.log('Token:', sessionStorage.getItem('token'));
        navigate('/homepage');
        
      } catch (error) {
        console.error('Erreur de connexion:', error);
        setErrors({ submit: 'Identifiants incorrects. Veuillez réessayer.' });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div
      className="flex justify-center items-center min-h-screen bg-cover bg-center"
      style={{ backgroundImage: `url(${background})` }}
    >
      <div className="flex justify-center items-center min-h-screen bg-white bg-opacity-80 p-6 rounded-lg shadow-lg">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* En-tête avec le logo */}
            <div className="bg-white px-6 py-8 text-center border-b border-gray-200">
              <img 
                src={logoUrl}
                alt="PORTNET - Guichet Unique National des Procédures du Commerce Extérieur" 
                className="h-16 mx-auto mb-2"
              />
              <p className="text-xs text-gray-500 mt-2">
                Guichet Unique National des Procédures du Commerce Extérieur
              </p>
            </div>

            {/* Formulaire de connexion */}
            <div className="px-8 py-6">
              <h2 className="text-xl font-semibold text-center text-gray-800 mb-6">
                Accès à votre espace
              </h2>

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
          </div>

          {/* Mention de copyright */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} PORTNET S.A. Tous droits réservés.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;