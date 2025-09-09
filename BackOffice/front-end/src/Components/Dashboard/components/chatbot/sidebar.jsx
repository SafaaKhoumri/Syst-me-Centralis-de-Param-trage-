
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useAxiosInstance} from '../../hook/useAxiosInstance';

export default function Sidebar({User}) {
  const axiosInstance=useAxiosInstance();
  const [conversations, setConversations] = useState([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const { i } = useParams(); // Pour obtenir l'ID de conversation actuel

  const loadConversations = () => {
    console.log("Chargement des conversations pour l'utilisateur :", User);
    axiosInstance.get(`/chatbot/getMessagesGroupedBySessionId/${User}`).then((response) => {
      setConversations(response.data);
    })
    
  }
  console.log(conversations)
  useEffect(() => {
    loadConversations();
  }, []);

  // Écouter les changements dans le localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      loadConversations();
    };

    // Écouter les changements du localStorage
    window.addEventListener('storage', handleStorageChange);
    
    // Créer un événement personnalisé pour les changements internes
    window.addEventListener('conversationsUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('conversationsUpdated', handleStorageChange);
    };
  }, []);

  // Obtenir le titre d'une conversation (premier message utilisateur)
 // ✅ Version corrigée
const getConversationTitle = (conversationid) => {
  try {
    // Vérifier si la conversation existe
    if (!conversations[conversationid] || !Array.isArray(conversations[conversationid])) {
      return 'Nouvelle conversation';
    }
    
    const conversationData = conversations[conversationid];
    
    // Vérifier s'il y a des messages
    if (conversationData.length === 0) {
      return 'Nouvelle conversation';
    }
    
    // Récupérer le premier message
    const firstMessage = conversationData[0];
    
    if (firstMessage && firstMessage.message && firstMessage.message.data && firstMessage.message.data.content) {
      return firstMessage.message.data.content.substring(0, 30) + (firstMessage.message.data.content.length > 30 ? '...' : '');
    }
    
    return 'Nouvelle conversation';
    
  } catch (error) {
    console.error('Erreur dans getConversationTitle:', error);
    return 'Conversation';
  }
};

  // Formater la date
  const formatDate = (dateString) => {
    console.log("Date reçue :", dateString);
   
  // Nettoyer la chaîne de date pour la rendre compatible avec Date()
  const cleanDateString = dateString
    .replace(/\.\d{6}/, '') // Supprimer les microsecondes (.300889)
    .replace(' +00:00', 'Z'); // Remplacer ' +00:00' par 'Z' (format UTC standard)
  
  const date = new Date(cleanDateString);
  
  // Vérifier si la date est valide
  if (isNaN(date.getTime())) {
    return 'Date invalide';
  }
  
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) {
    return 'Aujourd\'hui';
  } else if (diffDays === 2) {
    return 'Hier';
  } else if (diffDays <= 7) {
    return `Il y a ${diffDays - 1} jours`;
  } else {
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short' 
    });
  }
};

  // Sélectionner une conversation
  const handleConversationClick = (conversationId) => {
    // Naviguer vers la conversation
    navigate(`/homepage/assistantAi/${conversationId}`);
  };

  // Créer une nouvelle conversation
  const handleNewConversation = () => {
    window.dispatchEvent(new Event('conversationsUpdated'));
    const uniqueId = uuidv4();
    navigate(`/homepage/assistantAi/${uniqueId}`);
  };

  return (
    <div className={`flex flex-col h-screen bg-white border-r border-gray-200 shadow-lg transition-all duration-300 z-50 ${
      isCollapsed ? 'w-15' : 'w-75'
    }`}>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 min-h-15">
        <button 
          className="bg-none border-none text-lg cursor-pointer p-2 rounded text-gray-500 transition-colors hover:bg-gray-200"
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? 'Développer' : 'Réduire'}
        >
          {isCollapsed ? '→' : '←'}
        </button>
        {!isCollapsed && (
          <>
            <h2 className="text-lg font-semibold text-gray-800 m-0 flex-1 text-center">
              Conversations
            </h2>
            <button 
              className="bg-blue-600 text-white border-none w-8 h-8 rounded-full text-lg cursor-pointer flex items-center justify-center transition-colors hover:bg-blue-700"
              onClick={handleNewConversation}
              title="Nouvelle conversation"
            >
              +
            </button>
          </>
        )}
      </div>
      
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-2">
          {Object.keys(conversations).length === 0 ?(
            <div className="text-center py-10 px-5 text-gray-500">
              <p className="mb-4">Aucune conversation</p>
              <button 
                className="bg-blue-600 text-white border-none py-2 px-4 rounded-md text-sm cursor-pointer transition-colors hover:bg-blue-700"
                onClick={handleNewConversation}
              >
                Commencer une conversation
              </button>
            </div>
          ) : (
            Object.keys(conversations).map(sessionId => (
              <div
                key={sessionId}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors mb-1 relative ${
                  sessionId === i 
                    ? 'bg-blue-50 border border-blue-600' 
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => handleConversationClick(sessionId)}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800 mb-1 whitespace-nowrap overflow-hidden text-ellipsis">
                    {getConversationTitle(sessionId)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatDate(conversations[sessionId][0].createdAt)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

