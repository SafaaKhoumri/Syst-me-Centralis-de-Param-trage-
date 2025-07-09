import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

const MESSAGES_KEY = "chatbot_messages";

const Sidebar = () => {
  const [conversations, setConversations] = useState([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  const loadConversations = () => {
    try {
      const storedData = JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
      // Trier par dernière mise à jour
      const sortedConversations = storedData.sort((a, b) => 
        new Date(b.lastUpdated) - new Date(a.lastUpdated)
      );
      setConversations(sortedConversations);
    } catch (error) {
      console.error("Erreur lors du chargement des conversations :", error);
      setConversations([]);
    }
  };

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
  const getConversationTitle = (conversationid) => {
    try {
    const index = conversations.findIndex(conv => conv.conv_id === conversationid);
    if (index === -1) return 'Nouvelle conversation';
    const firstMessage=JSON.parse(conversations[index].messages)
     return  firstMessage[0].content || 'nouvelle conversation 1';
    } catch (error) {
      return 'Conversation';
    }
  };

  // Formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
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
  const handleConversationClick = (conversation) => {
    // Naviguer vers la conversation
    navigate(`/homepage/assistantAi/${conversation.conv_id}`);
  };

  // Créer une nouvelle conversation
  const handleNewConversation = () => {
    const uniqueId = uuidv4();
    navigate(`/homepage/assistantAi/${uniqueId}`);

  };



  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <button 
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? 'Développer' : 'Réduire'}
        >
          {isCollapsed ? '→' : '←'}
        </button>
        {!isCollapsed && (
          <>
            <h2 className="sidebar-title">Conversations</h2>
            <button 
              className="new-chat-btn"
              onClick={handleNewConversation}
              title="Nouvelle conversation"
            >
              +
            </button>
          </>
        )}
      </div>
      
      {!isCollapsed && (
        <div className="conversations-list">
          {conversations.length === 0 ? (
            <div className="empty-state">
              <p>Aucune conversation</p>
              <button 
                className="start-chat-btn"
                onClick={handleNewConversation}
              >
                Commencer une conversation
              </button>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.conv_id}
                className="conversation-item"
                onClick={() => handleConversationClick(conversation)}
              >
                <div className="conversation-content">
                  <div className="conversation-title">
                    {getConversationTitle(conversation.conv_id)}
                  </div>
                  <div className="conversation-date">
                    {formatDate(conversation.lastUpdated)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      
      <style jsx>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          height: 100vh;
          width: 300px;
          background: #fff;
          border-right: 1px solid #e5e7eb;
          box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          transition: width 0.3s ease;
        }
        
        .sidebar.collapsed {
          width: 60px;
        }
        
        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
          min-height: 60px;
        }
        
        .collapse-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          padding: 8px;
          border-radius: 4px;
          color: #6b7280;
          transition: background-color 0.2s;
        }
        
        .collapse-btn:hover {
          background: #e5e7eb;
        }
        
        .sidebar-title {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
          flex: 1;
          text-align: center;
        }
        
        .new-chat-btn {
          background: #246bfd;
          color: white;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          font-size: 18px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s;
        }
        
        .new-chat-btn:hover {
          background: #1d56cc;
        }
        
        .conversations-list {
          flex: 1;
          overflow-y: auto;
          padding: 8px;
        }
        
        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #6b7280;
        }
        
        .empty-state p {
          margin-bottom: 16px;
        }
        
        .start-chat-btn {
          background: #246bfd;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 14px;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .start-chat-btn:hover {
          background: #1d56cc;
        }
        
        .conversation-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: background-color 0.2s;
          margin-bottom: 4px;
          position: relative;
        }
        
        .conversation-item:hover {
          background: #f3f4f6;
        }
        
        .conversation-item.active {
          background: #e3f2fd;
          border: 1px solid #246bfd;
        }
        
        .conversation-content {
          flex: 1;
          min-width: 0;
        }
        
        .conversation-title {
          font-size: 14px;
          font-weight: 500;
          color: #1f2937;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .conversation-date {
          font-size: 12px;
          color: #6b7280;
        }
        
        .delete-btn {
          background: none;
          border: none;
          color: #dc2626;
          font-size: 18px;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          opacity: 0;
          transition: opacity 0.2s, background-color 0.2s;
          margin-left: 8px;
        }
        
        .conversation-item:hover .delete-btn {
          opacity: 1;
        }
        
        .delete-btn:hover {
          background: #fee2e2;
        }
        
        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            transform: translateX(-100%);
          }
          
          .sidebar.collapsed {
            width: 100%;
          }
          
          .sidebar.open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Sidebar;