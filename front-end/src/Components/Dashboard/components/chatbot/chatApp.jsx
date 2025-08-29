import React, { useState, useRef, useEffect } from "react";
import ChatMessages from "./chatMessage";
import ChatInput from "./chatInput";
import axios from "axios";
import createAxiosInstance from "../../axiosCustm/axiosConf";
import { v4 as uuidv4 } from 'uuid';
import { useParams } from 'react-router-dom';
import { useNavigate , useLocation } from 'react-router-dom';
import Sidebar from "./sidebar";
import { useAxiosInstance } from "../../hook/useAxiosInstance";


const ChatApp = () => {
  const location = useLocation();
  const { i } = useParams();
  const p = location.state?.portal || '{}'; // Récupérer l'état du portal depuis la navigation
  const axiosInstance = useAxiosInstance();
  console.log("ID de la conversation :", i,"portal : ",p);
  const [messages, setMessages] = useState([]);
  const [id_Messages, setId_Messages] = useState(0);
  
  // Fonction utilitaire pour gérer le localStorage
  const getStoredMessages = async (sessionId) => {
    try {
      const conv=await axiosInstance.get(`/chatbot/getMessage/${sessionId}`)
      console.log("conv : ",conv)
      if(conv.data==""){
        
        return [];
      }else{
        const formattedMessages = conv.data.map((item) => ({
        id:item.id,
        role: item.message.type === "human" ? "user" : "assistant",
        content0 : item.message.data.content.includes('{') ? item.message.data.content.substring(0,item.message.data.content.indexOf('{')) : item.message.data.content,
        content : item.message.data.content.includes('{') ?  JSON.parse(item.message.data.content.substring(item.message.data.content.indexOf('{'),item.message.data.content.lastIndexOf('}')+1)) : "",
        validated: item.validated
        }));
        return formattedMessages;

      }

      /*const storedData = JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
      const conversation = storedData.find(item => item.conv_id === conversationId);
      
      if (conversation && conversation.messages) {
        console.log("Messages trouvés pour la conversation :", conversationId);
        const parsed = JSON.parse(conversation.messages);
        return Array.isArray(parsed) ? parsed : [];
      }else{
        console.log("Aucun message trouvé pour la conversation :", conversationId);
      }
      return [];*/
    } catch (error) {
      console.error("Erreur lors de la récupération des messages :", error);
      return [];
    }
  };

  useEffect(() => {
     setMessages((prevMessages) => [
        ...prevMessages,
        {
          role: "assistant",
          content0: `Bienvenue dans l'assistant AI pour le portail ${p.name}. Comment puis-je vous aider aujourd'hui ?`,
          content: "",
        },
      ])
  }, [p]);


  
useEffect(() => {
  async function loadMessages() {
    const storedMessages = await getStoredMessages(i);
    
    // Si aucun message stocké, ajouter le message de bienvenue
    if (storedMessages.length === 0 && p.name) {
      setMessages([
        {
          role: "assistant",
          content0: `Bienvenue dans l'assistant AI pour le portail ${p.name}. Comment puis-je vous aider aujourd'hui ?`,
          content: "",
        },
      ]);
    } else {
      // Sinon, charger les messages stockés
      setMessages(storedMessages);
    }
  }
  
  loadMessages();
}, [i, p.name]); // Ajouter p.name dans les dépendances

  console.log("Messages initiaux :", messages);
  
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
 
  const [currentUser, setCurrentUser] = useState(null);
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [abortController, setAbortController] = useState(null);
  const taskIdRef = useRef(null);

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
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          role: "user",
          content0: userInput,
          content: "",
        },
      ])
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
          user_id: currentUser?.id || null,
          session_id: i,
          portal: p.name ? p : null,
        },
        { signal: controller.signal }
      );
      
      myTaskId = postRes.data.task_id;
      setCurrentTaskId(myTaskId);

      let result = null;
      let result0 = null;
      let id_Messages = 0;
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
          id_Messages = statusRes.data.result.id_ai_res;
          break;
        }
        if (statusRes.data.status === "error") {
          result = "Erreur lors du traitement de la requête.";
          break;
        }
        await new Promise((r) => setTimeout(r, 500));
      }
      setMessages((prevMessages) => [

        ...prevMessages,
        {
          role: "assistant",
          content0: result0 ?? "Aucune réponse disponible.",
          content: result ?? "Erreur de réponse ou délai dépassé.",
          id: id_Messages,
        },
      ])
      window.dispatchEvent(new CustomEvent('conversationsUpdated'));
      
    } catch (error) {
      if (cancelled || controller.signal.aborted) {
        setMessages((newMessages)=>[
          ...newMessages,
          {
            role: "assistant",
            content0: "Réponse interrompue par l'utilisateur.",
            content: "",
          },
        ]);
      } else {
        setMessages((newMessages)=>[
          ...newMessages,
          { role: "assistant", content0: "Erreur lors de l'appel API.", content: "" },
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

  const handleValidationUpdate = (messageIndex, isValidated) => {
  console.log(`🔄 Mise à jour validation pour message ${messageIndex}: ${isValidated}`);
  
  setMessages(prevMessages => 
    prevMessages.map((msg, index) => {
      if (index === messageIndex) {
        console.log(`✅ Message ${messageIndex} mis à jour: validated = ${isValidated}`);
        return { 
          ...msg, 
          validated: isValidated 
        };
      }
      return msg;
    })
  );
};


  const BotIcon = () => (
    <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="8" width="18" height="10" rx="5" fill="white" />
        <circle cx="8" cy="13" r="1.7" fill="#4e8dff" />
        <circle cx="16" cy="13" r="1.7" fill="#4e8dff" />
        <rect x="10" y="3" width="4" height="4" rx="2" fill="white" />
      </svg>
    </div>
  );

  if (!currentUser) {
    return (
      <>
      <p>loading ...</p>
      </>
    )
  }


  return (
    <div className="flex min-h-screen w-full bg-gray-100">
      <div className="flex-shrink-0 h-screen overflow-hidden">
        <Sidebar User={currentUser?.id}/>
      </div>
      {/* Conteneur fixe pour le chatapp - largeur fixe basée sur la sidebar */}
      <div className="w-[600px] max-w-2xl mx-auto my-10 box-border flex flex-col h-4/5 bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
        <header className="flex items-center gap-3 px-7 py-5 bg-white border-b border-gray-200 font-bold text-xl flex-shrink-0">
          <BotIcon />
          <span className="text-gray-800 tracking-wide">Assistant AI</span>
        </header>
        
        <main className="flex-1 overflow-y-auto px-5 py-7 bg-gray-50 flex flex-col">
          <ChatMessages messages={Array.from(messages)} />
          {loading && (
            <div className="flex items-center gap-2 bg-gray-50 rounded-2xl px-5 py-3 ml-11 w-16 h-7 mt-3">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>
        
        <footer className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
          <div className="flex items-center gap-3 w-full">
            <div className="flex-1">
              <ChatInput onSend={handleSendMessage} disabled={loading} />
            </div>
            {loading && (
              <button 
                className="flex items-center gap-2 px-4 h-9 min-w-20 text-sm font-medium text-red-600 bg-red-50 border-2 border-red-200 rounded-full cursor-pointer transition-all hover:bg-red-100 hover:border-red-300 hover:text-red-700 shadow-sm ml-2 select-none"
                onClick={handleStop}
              >
                <span className="inline-block w-4 h-4 rounded bg-red-600 mr-1 relative">
                  <span className="block w-2.5 h-2.5 bg-white absolute left-0.5 top-0.5 rounded-sm"></span>
                </span>
                Stop
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};

export default ChatApp;