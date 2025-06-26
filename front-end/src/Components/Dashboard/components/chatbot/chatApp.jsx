import React, { useState, useRef, useEffect } from "react";
import ChatMessages from "./chatMessage";
import ChatInput from "./chatInput";
import axios from "axios";
import createAxiosInstance from "../../axiosCustm/axiosConf";

const MESSAGES_KEY = "chatbot_messages";
const SESSION_KEY = "chatbot_session_id";

// Générer un ID de session unique
const generateSessionId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Vérifier si c'est une nouvelle session (redémarrage de l'app)
const isNewSession = () => {
  const currentSessionId = sessionStorage.getItem(SESSION_KEY);
  const storedSessionId = localStorage.getItem(SESSION_KEY);
  
  // Si pas de session dans sessionStorage, c'est un nouveau démarrage
  if (!currentSessionId) {
    const newSessionId = generateSessionId();
    sessionStorage.setItem(SESSION_KEY, newSessionId);
    localStorage.setItem(SESSION_KEY, newSessionId);
    return true;
  }
  
  // Si les sessions ne correspondent pas, c'est un nouveau démarrage
  if (currentSessionId !== storedSessionId) {
    localStorage.setItem(SESSION_KEY, currentSessionId);
    return true;
  }
  
  return false;
};

// Nettoyer les messages si c'est une nouvelle session
if (isNewSession()) {
  localStorage.removeItem(MESSAGES_KEY);
}

const ChatApp = () => {
  
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(MESSAGES_KEY);
    try {
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const axiosInstance = createAxiosInstance();
  const [currentUser, setCurrentUser] = useState(null);
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [abortController, setAbortController] = useState(null);
  const taskIdRef = useRef(null);

  // Sauvegarder à chaque changement
  useEffect(() => {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    try{
      axiosInstance
        .get("/aut/currentUser")
        .then((response) => {
          setCurrentUser(response.data);
        })
        .catch((error) => {
          console.error("Erreur lors de la récupération de l'utilisateur :", error);
        });
    }
    catch (error) {
      console.error("Erreur lors de la récupération de l'utilisateur :", error);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (userInput) => {
    if (!userInput.trim()) return;

    const newMessages = [...messages, { role: "user", content: userInput }];
    setMessages(newMessages);
    setLoading(true);

    const controller = new AbortController();
    setAbortController(controller);

    let myTaskId = null;
    let cancelled = false;

    try {
      const postRes = await axios.post(
        "http://localhost:5000/api/portal-assistant",
        {
          query: userInput,
          session_id: currentUser?.id || 1,
        },
        { signal: controller.signal }
      );
      myTaskId = postRes.data.task_id;
      setCurrentTaskId(myTaskId);

      let result = null;
      let result0 = null;
      while (true) {
        // Si on a annulé, sortir sans continuer le polling
        if (cancelled || controller.signal.aborted) {
          result = "Réponse interrompue par l'utilisateur.";
          break;
        }
        // On poll le backend
        const statusRes = await axios.get(
          `http://localhost:5000/api/task-status/${myTaskId}`,
          { signal: controller.signal }
        );
        if (
          statusRes.data.status === "completed" &&
          statusRes.data.result &&
          (statusRes.data.result.response ||
          statusRes.data.result.response0)
        ) {
          result = statusRes.data.result.response;
          result0 = statusRes.data.result.response0;
          break;
        }
        if (statusRes.data.status === "error") {
          result = "Erreur lors du traitement de la requête.";
          break;
        }
        await new Promise((r) => setTimeout(r, 500));
      }
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content0: result0 ?? "Aucune réponse disponible.",
          content: result ?? "Erreur de réponse ou délai dépassé.",
        },
      ]);
    } catch (error) {
      if (cancelled || controller.signal.aborted) {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content0: "Réponse interrompue par l'utilisateur.",
            content: "Réponse interrompue par l'utilisateur.",
          },
        ]);
      } else {
        setMessages([
          ...newMessages,
          { role: "assistant", content0: null, content: "Erreur lors de l'appel API." },
        ]);
      }
    } finally {
      setLoading(false);
      setAbortController(null);
      setCurrentTaskId(null);
    }
  };

  const handleStop = async () => {
    if (abortController) {
      abortController.abort();
      if (currentTaskId) {
        try {
          // Annule la tâche côté backend
          await axios.post(`http://localhost:5000/api/cancel-task/${currentTaskId}`);
        } catch (e) {
          // Optionnel : gestion d'erreur d'annulation
        }
      }
      // Pour bien sortir du polling
      setAbortController(null);
      setCurrentTaskId(null);
    }
  };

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

  return (
    <div className="chatapp-root">
      <header className="chatapp-header">
        <BotIcon />
        <span className="chatapp-title">Assistant AI</span>
      </header>
      <main className="chatapp-main">
        <ChatMessages messages={messages} />
        {loading && (
          <div className="chatapp-bubble assistant loading">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>
      <footer className="chatapp-footer">
        <div className="chatapp-footer-row">
          <ChatInput onSend={handleSendMessage} disabled={loading} />
          {loading && (
            <button className="stop-btn" onClick={handleStop}>
              <span className="stop-icon" /> Stop
            </button>
          )}
        </div>
      </footer>
      <style>{`
        :root {
          --primary: #246bfd;
          --primary-light: #4e8dff;
          --assistant-bg: #f4f6fb;
          --user-bg: #246bfd;
          --user-bg-light: #e9f1ff;
          --bubble-radius: 16px;
          --max-width: 480px;
          --shadow: 0 8px 40px 0 rgba(36,107,253,0.08);
          --stop-btn-size: 36px;
          --stop-btn-bg: #fff4f4;
          --stop-btn-border: #ffd3d3;
          --stop-btn-color: #e95549;
        }
        .chatapp-root {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          max-width: var(--max-width);
          height: 75vh;
          min-height: 520px;
          margin: 40px auto;
          border-radius: 20px;
          background: #fff;
          box-shadow: var(--shadow);
          overflow: hidden;
          border: 1px solid #f0f1f3;
        }
        .chatapp-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px 12px 28px;
          background: #fff;
          border-bottom: 1px solid #f1f1f1;
          font-weight: 700;
          font-size: 1.23rem;
        }
        .chatapp-title {
          letter-spacing: 0.01em;
          color: #222;
        }
        .chatapp-main {
          flex: 1;
          overflow-y: auto;
          padding: 28px 18px 18px 18px;
          background: var(--assistant-bg);
          display: flex;
          flex-direction: column;
        }
        .chatapp-footer {
          background: #fff;
          border-top: 1px solid #f1f1f1;
          padding: 16px 18px;
        }
        .chatapp-footer-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        /* Loader bubble */
        .chatapp-bubble.assistant.loading {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f4f6fb;
          border-radius: var(--bubble-radius);
          padding: 10px 20px;
          margin: 10px 0 0 44px;
          width: 60px;
          height: 26px;
        }
        .chatapp-bubble .dot {
          width: 8px;
          height: 8px;
          background: #b5b8c0;
          border-radius: 50%;
          display: inline-block;
          animation: chatapp-dot-bounce 1.2s infinite both;
        }
        .chatapp-bubble .dot:nth-child(2) { animation-delay: 0.2s; }
        .chatapp-bubble .dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes chatapp-dot-bounce {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.4; }
          40% { transform: scale(1.2); opacity: 1; }
        }
        /* Stop Button Styles */
        .stop-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 0 18px;
          height: var(--stop-btn-size);
          min-width: 76px;
          font-size: 1rem;
          font-weight: 500;
          color: var(--stop-btn-color);
          background: var(--stop-btn-bg);
          border: 1.5px solid var(--stop-btn-border);
          border-radius: 999px;
          cursor: pointer;
          transition: background 0.15s, border 0.15s, color 0.15s;
          box-shadow: 0 1px 4px 0 rgba(233,85,73,0.08);
          outline: none;
          margin-left: 6px;
          user-select: none;
        }
        .stop-btn:hover, .stop-btn:focus {
          background: #ffeaea;
          border-color: #ffbdbd;
          color: #d22f1a;
        }
        .stop-icon {
          display: inline-block;
          width: 16px;
          height: 16px;
          border-radius: 3px;
          background: var(--stop-btn-color);
          margin-right: 4px;
          position: relative;
        }
        .stop-icon::after {
          content: "";
          display: block;
          width: 10px;
          height: 10px;
          background: #fff;
          position: absolute;
          left: 3px;
          top: 3px;
          border-radius: 2px;
        }
        @media (max-width: 600px) {
          .chatapp-root {
            max-width: 100vw;
            min-height: 100vh;
            border-radius: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ChatApp;