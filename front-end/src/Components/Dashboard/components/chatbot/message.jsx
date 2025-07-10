import React from "react";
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

const Message = ({msgKey, role, content0, content }) => {
  const axiosInstance = useAxiosInstance();
  const itemValidated = new Map();
  
  // Utiliser sessionStorage au lieu de localStorage
  const [taskValidated, setTaskValidated] = React.useState(()=>{
    const storedData = sessionStorage.getItem("taskValidated");
    if (storedData) {
      const parsedData = Array.from(JSON.parse(storedData));
      const item = parsedData.find(item => item.msgKey === msgKey);
      return item ? item.validated === "true" : false;
    }
    return false;
  });

  // Effet pour nettoyer le localStorage au montage du composant
  React.useEffect(() => {
    // Vider le localStorage au démarrage de l'application
    localStorage.removeItem("taskValidated");
    
    // Optionnel: Nettoyer aussi lors de la fermeture du navigateur
    const handleBeforeUnload = () => {
      localStorage.removeItem("taskValidated");
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  console.log("taskValidated : ", sessionStorage.getItem("taskValidated"));
  const isUser = role === "user";
  const showValidateButton = !isUser && content && content0 && !taskValidated;
  if (content0 === undefined) {
    content0 = "";
  }

  function handleValidate(content) {
    console.log("handleValidate called with content: ", content);
    axiosInstance.post("/Portail/validate-task",content)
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
          paddingTop: !isUser && taskValidated ? "48px" : undefined,
        }}
      >
        {/* Affiche la barre verte uniquement si la tâche est validée */}
        {!isUser && taskValidated && (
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
        {(showValidateButton && !taskValidated) ? (
          <button
            className="validate-task-btn mt-2"
            onClick={() => {
              const data = sessionStorage.getItem("taskValidated");
              let task = [];
              if (data) {
                try {
                  task = Array.from(JSON.parse(data));
                } catch (e) {
                  task = [];
                }
              }
              task.push({msgKey, validated: "true"});
              setTaskValidated(true);
              sessionStorage.setItem("taskValidated", JSON.stringify(task));
              handleValidate(content);
            }}  
          >
            Valider la tâche
          </button>
        ) : (
          taskValidated && (
            <button style={{ color:'green' }} >
              Tâche validée.
            </button>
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
        }
        .validate-task-btn:hover {
          background-color: #2563eb;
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