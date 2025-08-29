import React, { useState, useEffect } from "react";
import PortalTreeView from "./PortalTreeView";
import { useAxiosInstance } from "../../hook/useAxiosInstance";

const BotIcon = () => (
  <div className="msg-avatar assistant">
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="8" width="18" height="10" rx="5" fill="#4e8dff" />
      <circle cx="8" cy="13" r="1.7" fill="#fff" />
      <circle cx="16" cy="13" r="1.7" fill="#fff" />
      <rect x="10" y="3" width="4" height="4" rx="2" fill="#4e8dff" />
    </svg>
  </div>
);

const TaskValidatedBar = ({ message = "Tâche validée !" }) => (
  <div className="task-validated-bar">
    <span className="checkmark" aria-label="Valide">✔️</span>
    <span className="validated-text">{message}</span>
  </div>
);

const Message = ({ msgKey, id_message, role, content0, content, validated, onValidationUpdate }) => {
  const [task_validate, setTask_validate] = useState(validated);
  const [isValidating, setIsValidating] = useState(false);
  const axiosInstance = useAxiosInstance();
  
  // Synchroniser l'état local avec la prop validated
  useEffect(() => {
    setTask_validate(validated);
  }, [validated]);
  
  content0 = content0 != null ? content0.replaceAll('`', "").replaceAll('json', "") : null;
  
  console.log("id_message: ", id_message, "\nrole : ", role == 'user', "\ncontent : ", content, "\ncontent0 : ", content0, '\nvalidate : ', validated);
  
  const isUser = role === "user";
  const showValidateButton = !isUser && content && !task_validate;
  
  if (content0 === undefined) {
    content0 = "";
  }
  
  async function handleValidate(content) {
    if (isValidating) return; // Éviter les double-clics
    
    try {
      setIsValidating(true);
      setTask_validate(true);
      
      console.log(`🚀 Validation de la tâche pour le message ${msgKey}`);
      
      const response = await axiosInstance.post("/Portail/validate-task", {
        content,
        id_message
      });
      
      console.log("✅ Portail créé avec succès : ", response.data);
      
      // Notifier le parent pour mettre à jour l'état global
      if (onValidationUpdate) {
        onValidationUpdate(msgKey, true);
      }
      
    } catch (error) {
      console.error("❌ Erreur lors de la validation :", error);
      // En cas d'erreur, revenir à l'état non validé
      setTask_validate(false);
      
      // Optionnel : Afficher une notification d'erreur à l'utilisateur
      alert("Erreur lors de la validation de la tâche. Veuillez réessayer.");
    } finally {
      setIsValidating(false);
    }
  }

  return (
    <div
      className={`chat-message-row flex w-full my-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && <BotIcon />}
      <div
        className={`chat-bubble px-4 py-2 rounded-lg max-w-[75%] break-words shadow-md relative ${
          isUser
            ? "bg-blue-500 text-white rounded-br-none ml-2"
            : "bg-gray-200 text-gray-800 rounded-bl-none mr-2"
        }`}
        style={{
          paddingTop: !isUser && task_validate ? "48px" : undefined,
        }}
      >
        {/* Affiche la barre verte uniquement si la tâche est validée */}
        {!isUser && task_validate && (
          <div className="green-status-bar">
            <TaskValidatedBar />
          </div>
        )}

        {(content && typeof content === "object" && content.groupMenu) ? (
          <PortalTreeView portal={{ content, content0 }} />
        ) : (
          <span>{String(content) + content0}</span>
        )}

        {/* Affiche le bouton de validation si besoin */}
        {showValidateButton ? (
          <button
            className={`validate-task-btn mt-2 ${isValidating ? 'validating' : ''}`}
            onClick={() => handleValidate(content)}
            disabled={isValidating}
          >
            {isValidating ? 'Validation...' : 'Valider la tâche'}
          </button>
        ) : (
          !isUser && content && task_validate && (
            <div className="mt-2 text-green-600 font-medium flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Tâche validée
            </div>
          )
        )}
      </div>

      <style>{`
        .green-status-bar {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          min-height: 40px;
          background: linear-gradient(90deg, #38d39f 0%, #43e97b 100%);
          color: #fff;
          border-top-left-radius: 12px;
          border-top-right-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding: 0 18px;
          font-size: 1rem;
          z-index: 1;
          box-shadow: 0 2px 8px 0 #38d39f22;
        }
        .task-validated-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #fff;
          font-weight: 600;
          font-size: 1.1em;
          padding: 8px 0;
        }
        .task-validated-bar .checkmark {
          font-size: 1.5em;
        }
        .validate-task-btn {
          background-color: #4e8dff;
          color: white;
          border: none;
          border-radius: 6px;
          padding: 6px 14px;
          font-size: 1em;
          cursor: pointer;
          transition: background 0.2s;
          margin-top: 12px;
          position: relative;
        }
        .validate-task-btn:hover:not(:disabled) {
          background-color: #2563eb;
        }
        .validate-task-btn:disabled {
          background-color: #94a3b8;
          cursor: not-allowed;
        }
        .validate-task-btn.validating::after {
          content: '';
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          width: 12px;
          height: 12px;
          border: 2px solid #ffffff;
          border-top: 2px solid transparent;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: translateY(-50%) rotate(0deg); }
          100% { transform: translateY(-50%) rotate(360deg); }
        }
        .chat-avatar-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.6em;
          border-radius: 50%;
          background: #e2e8f0;
          margin-top: 2px;
          box-shadow: 0 2px 8px #0001;
        }
        .chat-avatar-icon.bot {
          background: #dbeafe;
          color: #2563eb;
          margin-right: 8px;
        }
        .chat-avatar-icon.user {
          background: #fee2e2;
          color: #be185d;
          margin-left: 8px;
        }
        .chat-message-row {
          align-items: flex-end;
        }
        .chat-bubble {
          position: relative;
        }
      `}</style>
    </div>
  );
};

export default Message;