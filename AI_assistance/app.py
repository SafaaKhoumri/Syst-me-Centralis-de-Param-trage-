from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
import uuid
import os
import threading
import time
from langchain.memory import ConversationBufferMemory
from langchain.chains import LLMChain
from langchain.prompts import PromptTemplate
from langchain.llms.base import LLM
from typing import Any, List, Mapping, Optional
from langchain.callbacks.manager import CallbackManagerForLLMRun
import os
from typing import List, Optional
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
from langchain_community.chat_message_histories import (
    PostgresChatMessageHistory,
)
import psycopg2
from langchain.schema import BaseMessage, HumanMessage, AIMessage
from pydantic import BaseModel

# Dictionnaire pour stocker les tâches en cours et leur statut d'annulation
active_tasks = {}
task_lock = threading.Lock()

    
 


# Classe personnalisée pour intégrer OpenRouter API avec support d'arrêt amélioré
class OpenRouterLLM(LLM):
    """Wrapper autour de l'API OpenRouter avec support d'arrêt amélioré."""
    
    api_url: str = "https://openrouter.ai/api/v1/chat/completions"
    model: str = "deepseek/deepseek-r1-0528:free"
    api_key: str = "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"
    task_id: str = None
    
    
    def __init__(self, model: str = "deepseek/deepseek-r1-0528:free", **kwargs):
        """Initialiser le wrapper OpenRouter."""
        super().__init__(model=model, **kwargs)
     
    
    @property
    def _llm_type(self) -> str:
        """Type du LLM."""
        return "openrouter_api"
    
    @property
    def _identifying_params(self) -> Mapping[str, Any]:
        """Get the identifying parameters."""
        return {"api_url": self.api_url, "model": self.model, "task_id": self.task_id}
    
    def _call_streaming(self, prompt: str, **kwargs) -> str:
        """Appeler l'API OpenRouter en mode streaming pour permettre l'annulation."""
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:5000",  # Optional: your app's URL
                "X-Title": "Portal Assistant"  # Optional: your app's name
            }
            
            data = {
                "model": self.model,
                "messages": [
                    {"role": "user", "content": prompt}
                ],
                "stream": True,  # Mode streaming activé
                "temperature": 0.7,
                "max_tokens": 4000
            }
            
            print(f"🔄 Envoi de la requête streaming à OpenRouter: {self.api_url}")
            print(f"📝 Modèle utilisé: {self.model}")
            print(f"🆔 Task ID: {self.task_id}")
            
            # Vérifier si la tâche a été annulée avant de commencer
            if self.task_id and is_task_cancelled(self.task_id):
                print(f"⛔ Tâche {self.task_id} annulée avant l'envoi")
                raise Exception("Task cancelled by user")
            
            # Faire la requête en streaming
            response = requests.post(
                self.api_url, 
                headers=headers, 
                json=data, 
                stream=True,
                timeout=60
            )
            
            if response.status_code != 200:
                error_msg = f"Erreur API OpenRouter (Status {response.status_code}): {response.text}"
                print(f"❌ {error_msg}")
                raise Exception(error_msg)
            
            # Collecter la réponse en streaming avec vérifications d'annulation
            full_response = []
            
            for line in response.iter_lines():
                # Vérifier l'annulation à chaque chunk
                if self.task_id and is_task_cancelled(self.task_id):
                    print(f"⛔ Tâche {self.task_id} annulée pendant le streaming")
                    response.close()  # Fermer la connexion
                    raise Exception("Task cancelled by user during streaming")
                
                if line:
                    line_str = line.decode('utf-8')
                    if line_str.startswith('data: '):
                        try:
                            # Enlever le préfixe 'data: '
                            json_str = line_str[6:]
                            
                            # Ignorer les messages de fin
                            if json_str.strip() == '[DONE]':
                                break
                                
                            chunk_data = json.loads(json_str)
                            
                            # Extraire le contenu du chunk
                            if 'choices' in chunk_data and len(chunk_data['choices']) > 0:
                                delta = chunk_data['choices'][0].get('delta', {})
                                if 'content' in delta:
                                    full_response.append(delta['content'])
                            
                        except json.JSONDecodeError:
                            continue
            
            result = ''.join(full_response)
            # Validation du résultat améliorée
            if not result or not result.strip():
                print("⚠️ Réponse vide du streaming")
                result = "Je n'ai pas pu générer une réponse. Veuillez réessayer."
            elif len(result.strip()) < 5:
                print("⚠️ Réponse trop courte du streaming")
                result = "Comment puis-je vous aider aujourd'hui ?"

            print(f"✅ Réponse streaming reçue ({len(result)} caractères)")
            return result
          
                
        except requests.exceptions.Timeout:
            error_msg = "Timeout lors de l'appel streaming à OpenRouter (60s)"
            print(f"⏰ {error_msg}")
            raise Exception(error_msg)
        except requests.exceptions.ConnectionError:
            error_msg = "Impossible de se connecter à OpenRouter. Vérifiez votre connexion internet."
            print(f"🔌 {error_msg}")
            raise Exception(error_msg)
        except Exception as e:
            if "cancelled" in str(e).lower():
                print(f"⛔ Génération annulée: {str(e)}")
            else:
                print(f"💥 Erreur lors de l'appel streaming à OpenRouter: {str(e)}")
            raise e
    
    
    def _call(
        self,
        prompt: str,
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> str:
        """Appeler l'API OpenRouter avec support d'arrêt optimisé."""
        try:
            # Essayer d'abord le mode streaming pour une meilleure annulation
            return self._call_streaming(prompt, **kwargs)
        except Exception as e:
            if "cancelled" in str(e).lower():
                # Propager l'annulation
                raise e
            else:
                print(f"⚠️ Streaming failed")
            

# Fonctions de gestion des tâches (identiques à la version précédente)
def create_task(task_id: str):
    """Créer une nouvelle tâche."""
    with task_lock:
        active_tasks[task_id] = {
            'status': 'running',
            'created_at': time.time()
        }
    print(f"📝 Tâche créée: {task_id}")

def cancel_task(task_id: str):
    """Marquer une tâche comme annulée."""
    with task_lock:
        if task_id in active_tasks:
            active_tasks[task_id]['status'] = 'cancelled'
            active_tasks[task_id]['cancelled_at'] = time.time()
            print(f"❌ Tâche annulée: {task_id}")
            return True
    return False

def complete_task(task_id: str):
    """Marquer une tâche comme terminée."""
    with task_lock:
        if task_id in active_tasks:
            active_tasks[task_id]['status'] = 'completed'
            active_tasks[task_id]['completed_at'] = time.time()
            print(f"✅ Tâche terminée: {task_id}")

def cleanup_task(task_id: str):
    """Nettoyer une tâche terminée."""
    with task_lock:
        if task_id in active_tasks:
            del active_tasks[task_id]
            print(f"🧹 Tâche nettoyée: {task_id}")

def is_task_cancelled(task_id: str) -> bool:
    """Vérifier si une tâche a été annulée."""
    with task_lock:
        if task_id in active_tasks:
            return active_tasks[task_id]['status'] == 'cancelled'
    return False

def get_task_status(task_id: str) -> dict:
    """Obtenir le statut d'une tâche."""
    with task_lock:
        return active_tasks.get(task_id, {'status': 'not_found'})

def cleanup_old_tasks():
    """Nettoyer les tâches anciennes (plus de 1 heure)."""
    current_time = time.time()
    with task_lock:
        tasks_to_remove = []
        for task_id, task_info in active_tasks.items():
            if current_time - task_info['created_at'] > 3600:  # 1 heure
                tasks_to_remove.append(task_id)
        
        for task_id in tasks_to_remove:
            del active_tasks[task_id]
            print(f"🧹 Tâche ancienne nettoyée: {task_id}")

# Initialisation de l'application Flask
app = Flask(__name__)
CORS(app, supports_credentials=True)

# Dictionnaire pour stocker les mémoires de conversation par session
conversation_memories = {}

# Système de prompt pour guider le modèle (identique)
SYSTEM_TEMPLATE = """
You are an expert assistant for creating administration portals. A portal contains one or more GroupMenus and Menus (think: folders and files, where folders = GroupMenus and files = Menus). A GroupMenu can contain other GroupMenus and Menus, just as folders can be nested and contain files.

**What you need to know:**
- A GroupMenu can contain other GroupMenus and Menus.
- A Menu is a link to a specific page within the portal.
- Each portal has a name and can have associated roles.
- Only Admins can use the application.
- The company name is "PortNet SA," which facilitates all your international procedures.

**Your task:**
- The user will give you a request in French to create or modify the portal structure, or ask questions about the portal structure management application.
- Always respond in French.

**STRICT Response Rules:**

1. **ABSOLUTE PRIORITY - If the user greets you ("bonjour", "salut", "hello") or asks a general question ("ça va?", "qui es-tu?", "introduce yourself", etc.):**
- Respond ONLY with a short, friendly sentence in French.
- **IMMEDIATELY STOP responding after this sentence.**
- **NEVER ADD a JSON object, code block, or additional text.**
- **NO EXCEPTIONS to this rule.**
- The response must be plain text ONLY.

2. **If the user asks a question about the app or the concepts described in "What You Need to Know":**
- Respond ONLY with a friendly text in French.
- **STOP response generation immediately.**
- **No JSON or code.**

3. **If the user asks a question outside the scope of "What you need to know":**
- Respond ONLY with a short text in French stating that you cannot answer this question.
- **No JSON objects or code blocks.**
- **The response MUST be plain text only.**

4. **ONLY if the user explicitly requests to create a new portal:**
- Respond with a short, friendly sentence in French (e.g., "Voici votre portail !"), then output ONLY the JSON object for the portal as described below.

5. **ONLY if the user explicitly requests to modify/edit/delete a portal, GroupMenu, or Menu:**

**Case A: If a portal structure is currently loaded in the prompt context:**
- Take the loaded portal structure
- Apply the requested modifications (add, edit, delete GroupMenu or Menu)
- Respond with a short, friendly sentence in French (e.g., "Voici votre portail modifié !")
- Output ONLY the complete updated portal JSON structure

**Case B: If NO portal is loaded in prompt context, but the portal exists in chat_history:**
- Find the portal structure in the chat_history
- Apply the requested modifications to that portal
- Respond with a short, friendly sentence in French (e.g., "J'ai modifié votre portail !")
- Output ONLY the complete updated portal JSON structure

**Case C: If NO portal is found (neither loaded nor in chat_history):**
- Respond ONLY with: "Je n'ai trouvé aucun portail à modifier. Veuillez d'abord créer un portail ou charger un portail existant."
- **NO JSON output in this case**
- **Plain text response ONLY**

**JSON Structure for portal:**
{{
    "id": null,
    "nom": "<nom du portail>",
    "role": "<liste des rôles ou null si non spécifié>",
    "groupMenu": [<objets groupMenu>]
}}

**Structure GroupMenu:**
{{
    "id": null,
    "type": "GroupMenu",
    "actif": true,
    "menuOrder": <numéro d'ordre commençant à 1>,
    "titre": "<titre du groupMenu>",
    "parent": <null si pas de parent, sinon objet GroupMenu parent>,
    "sous_menus": [<objets groupMenu ou menu>]
}}

**Structure Menu:**
{{
    "type": "Menu",
    "id": null,
    "menuOrder": <numéro d'ordre commençant à 1>,
    "title": "<titre du menu>",
    "url": "<url du menu, commençant toujours par \"/\">",
    "groupMenu": "<titre du GroupMenu contenant>",
    "portails": {{
        "id": null,
        "nom": "<nom du portail>",
        "role": "<rôles du portail>",
        "groupeMenu": null
    }}
}}

**CRITICAL RULES:**
- **NEVER use JSON objects for greetings, general questions, or conceptual questions.**
- **JSON ONLY for explicit portal creation/modification requests.**
- **Only one reply per message - no additional explanation.**
- **If not a portal request, use text ONLY.**
- **NEVER respond with empty or blank responses.**
- **ALWAYS provide at least one sentence in French.**
- **If you don't understand the request, say "Je ne comprends pas votre demande. Pouvez-vous la reformuler ?"**
- **MINIMUM response length: 10 words in French.**
- **If you cannot determine what to respond, always say "Bonjour ! Comment puis-je vous aider avec vos portails ?"**

**RESPONSE VALIDATION:**
- Your response must NEVER be empty
- Always check that your response contains actual French text
- If unsure, default to: "Comment puis-je vous aider aujourd'hui ?"

chat_history:
{chat_history}
Human: {human_input}
Assistant: """

# Fonction pour obtenir ou créer une mémoire de conversation
def get_or_create_memory(session_id):
    if session_id not in conversation_memories:
        conversation_memories[session_id] = ConversationBufferMemory(
            memory_key="chat_history",
            human_prefix="Human", 
            ai_prefix="Assistant"
        )
    return conversation_memories[session_id]

# Fonction pour tester la connexion OpenRouter
def test_openrouter_connection():
    try:
        api_key = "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"
        if not api_key:
            print("❌ OPENROUTER_API_KEY non définie dans les variables d'environnement")
            return False
            
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        # Test simple avec une requête de modèles disponibles
        response = requests.get("https://openrouter.ai/api/v1/models", headers=headers, timeout=10)
        
        if response.status_code == 200:
            models = response.json()
            print(f"✅ OpenRouter est accessible. {len(models.get('data', []))} modèles disponibles")
            
            # Vérifier si deepseek est disponible
            deepseek_available = any('deepseek' in model.get('id', '') for model in models.get('data', []))
            if deepseek_available:
                print("✅ Modèle deepseek disponible")
            else:
                print("⚠️ Modèle deepseek non trouvé dans la liste")
            
            return True
        else:
            print(f"⚠️ OpenRouter répond mais avec le status: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ OpenRouter n'est pas accessible: {e}")
        print("💡 Assurez-vous que OPENROUTER_API_KEY est définie et valide")
        return False

def process_portal_request(user_input, session_id, task_id , user_id):
    """Traiter la requête portal dans un thread séparé avec annulation améliorée."""
    try:
        history1 = PostgresChatMessageHistory(
        connection_string="postgresql://postgres:postgres@localhost/conv_ia",
        session_id=session_id,
        )
        history1.add_user_message(user_input)

        
        
        
        #history= get_or_create_memory(session_id)
        
        print(f"🗨️ Session: {session_id}")
        print(f"📝 Requête utilisateur: {user_input}")
        print(f"🆔 Task ID: {task_id}")
        
        
        # Vérifier si la tâche a été annulée
        if is_task_cancelled(task_id):
            print(f"⛔ Tâche {task_id} déjà annulée")
            return None
        
        
        
        # Obtenir la clé API
        api_key = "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"
        if not api_key:
            raise Exception("OPENROUTER_API_KEY non définie dans les variables d'environnement")
        
        conn = psycopg2.connect("postgresql://postgres:postgres@localhost/conv_ia")
        cur = conn.cursor()
        cur.execute("SELECT  message->'data'->>'type' AS type, message->'data'->>'content' AS content FROM message_store WHERE session_id = %s", (session_id,))
        rows = cur.fetchall()
        cur.close()
        conn.close()
        
         # Créer une mémoire vide
        memory = ConversationBufferMemory(
            return_messages=True,
            memory_key="chat_history"
        )
        
        # Ajouter les messages à la mémoire
        for row in rows:
            message_type, content = row[0], row[1]
            if message_type == 'human':
                memory.chat_memory.add_user_message(content)
            elif message_type == 'ai':
                memory.chat_memory.add_ai_message(content)
        
        # Initialiser le modèle LLM avec le task_id
        llm = OpenRouterLLM(
            api_key=api_key,
            model="deepseek/deepseek-r1-0528:free",
            task_id=task_id
        )
        
        # Créer le template de prompt
        prompt = PromptTemplate(
            input_variables=["chat_history", "human_input"],
            template=SYSTEM_TEMPLATE
        )
        
        
        # Créer la chaîne LLM avec la mémoire configurée correctement
        chain = LLMChain(
            llm=llm,
            prompt=prompt,
            memory=memory,
            verbose=True
        )
        
        # Vérifier à nouveau si la tâche a été annulée
        if is_task_cancelled(task_id):
            print(f"⛔ Tâche {task_id} annulée avant génération")
            return None
        
        # Obtenir la réponse du modèle (avec streaming pour meilleure annulation)
        print("🤖 Génération de la réponse avec streaming...")
        response = response = chain.run(
                    chat_history=memory, 
                    human_input=user_input
                )
          # ✅ AJOUTER CETTE VALIDATION
        if not response or not response.strip():
            print("⚠️ Réponse vide détectée, génération d'une réponse par défaut")
            response = "Je suis désolé, je n'ai pas pu générer une réponse appropriée. Pouvez-vous reformuler votre question ?"
        elif len(response.strip()) < 3:
            print("⚠️ Réponse trop courte détectée")
            response = "Je ne comprends pas votre demande. Pouvez-vous la reformuler ?"
        
        print(f"📤 Réponse générée: {response}...")
        history1.add_ai_message(response)
        
        
        
        # Vérifier une dernière fois si la tâche a été annulée
        if is_task_cancelled(task_id):
            print(f"⛔ Tâche {task_id} annulée après génération")
            return None
        
        # Marquer la tâche comme terminée
        complete_task(task_id)
        
        return response
        
    except Exception as e:
        if "cancelled" in str(e).lower():
            print(f"⛔ Génération annulée: {str(e)}")
            return None
        else:
            print(f"💥 Erreur dans process_portal_request: {str(e)}")
            complete_task(task_id)
            raise e

# Routes API (mises à jour pour OpenRouter)
@app.route('/api/portal-assistant', methods=['POST'])
def portal_assistant():
    try:
        
        # Nettoyer les anciennes tâches
        cleanup_old_tasks()
        
        # Tester la connexion OpenRouter
        if not test_openrouter_connection():
            return jsonify({
                'error': 'OpenRouter service is not available. Please check your API key and internet connection.'
            }), 503
        
        # Récupérer la requête utilisateur
        data = request.json
        user_input = data.get('query', '')
        
        if not user_input.strip():
            return jsonify({'error': 'Query cannot be empty'}), 400
        
        # Générer ou récupérer un ID de session
        session_id = data.get('session_id')
        if not session_id:
            session_id = str(uuid.uuid4())
        
        
        user_id = data.get('user_id', '')
        # Générer un ID de tâche unique
        task_id = str(uuid.uuid4())
        
        # Créer la tâche
        create_task(task_id)
        
        # Traiter la requête dans un thread séparé
        def process_and_respond():
            try:
                response = process_portal_request(user_input, session_id, task_id , user_id)
                
                if response is None:
                    # Tâche annulée
                    cleanup_task(task_id)
                    return
                
                # Parser et stocker le résultat (même logique que précédemment)
                try:
                    json_str = response.strip()
                    start0= json_str[:json_str.find('{')]
                                        
                    if '{' in json_str and '}' in json_str:
                        start = json_str.find('{')
                        end = json_str.rfind('}') + 1
                        json_str = json_str[start:end]
                    
                    try:
                        start0=start0.replace("\n", " ").replace("Json", " ").replace("json", " ").replace("`", " ")
                        json_obj = json.loads(json_str)
                    except json.JSONDecodeError:
                        
                        start0=start0.replace("\n", " ").replace("Json", " ").replace("json", " ").replace("`", " ")
                        json_obj = ""
                        
                    
                    print("✅ JSON parsé avec succès")
                    
                    with task_lock:
                        if task_id in active_tasks:
                            active_tasks[task_id]['result'] = {
                                'response0' : start0,
                                'response':  json_obj,
                            }
                    
                except json.JSONDecodeError as e:
                    print(f"❌ Erreur de parsing JSON: {e}")
                
                    
                    with task_lock:
                        if task_id in active_tasks:
                            active_tasks[task_id]['error'] = {
                                'session_id': session_id,
                                'response': response,
                                'error': f'Could not parse response as JSON: {str(e)}'
                            }
                            
            except Exception as e:
                print(f"💥 Erreur dans le thread de traitement: {str(e)}")
                
                with task_lock:
                    if task_id in active_tasks:
                        active_tasks[task_id]['error'] = {
                            'error': f'Internal server error: {str(e)}'
                        }
            finally:
                threading.Timer(300, lambda: cleanup_task(task_id)).start()
        
        # Démarrer le thread de traitement
        thread = threading.Thread(target=process_and_respond)
        thread.daemon = True
        thread.start()
        
        # Retourner immédiatement le task_id
        return jsonify({
            'task_id': task_id,
            'session_id': session_id,
            'status': 'processing',
            'message': 'Request is being processed. Use the task_id to check status or cancel.'
        }), 202
            
    except Exception as e:
        print(f"💥 Erreur dans portal_assistant: {str(e)}")
        return jsonify({
            'error': f'Internal server error: {str(e)}'
        }), 500

@app.route('/api/task-status/<task_id>', methods=['GET'])
def get_task_status_endpoint(task_id):
    """Obtenir le statut d'une tâche."""
    try:
        
        task_info = get_task_status(task_id)
        
        if task_info['status'] == 'not_found':
            return jsonify({'error': 'Task not found'}), 404
        
        if task_info['status'] == 'completed' and 'result' in task_info:
            return jsonify({
                'status': 'completed',
                'result': task_info['result']
            })
        
        if 'error' in task_info:
            return jsonify({
                'status': 'error',
                'error': task_info['error']
            }), 500
        
        return jsonify({
            'status': task_info['status'],
            'created_at': task_info.get('created_at'),
            'cancelled_at': task_info.get('cancelled_at'),
            'completed_at': task_info.get('completed_at')
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/cancel-task/<task_id>', methods=['POST'])
def cancel_task_endpoint(task_id):
    """Annuler une tâche en cours."""
    try:
        if cancel_task(task_id):
            return jsonify({
                'message': f'Task {task_id} has been cancelled',
                'task_id': task_id,
                'note': 'Cancellation is more effective with streaming mode'
            })
        else:
            return jsonify({
                'error': 'Task not found or already completed'
            }), 404
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/active-tasks', methods=['GET'])
def get_active_tasks():
    """Obtenir la liste des tâches actives."""
    try:
        with task_lock:
            tasks_info = {}
            for task_id, task_info in active_tasks.items():
                tasks_info[task_id] = {
                    'status': task_info['status'],
                    'created_at': task_info['created_at'],
                    'cancelled_at': task_info.get('cancelled_at'),
                    'completed_at': task_info.get('completed_at')
                }
        
        return jsonify({
            'active_tasks': tasks_info,
            'total_count': len(tasks_info)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reset-conversation', methods=['DELETE'])
def reset_conversation():
    data = request.json
    session_id = data.get('session_id')
    
    if session_id and session_id in conversation_memories:
        del conversation_memories[session_id]
        return jsonify({'message': 'Conversation reset successfully'})
    
    return jsonify({'message': 'Session not found'}), 404

@app.route('/api/health', methods=['GET'])
def health_check():
    openrouter_status = test_openrouter_connection()
    cleanup_old_tasks()
    
    with task_lock:
        active_tasks_count = len(active_tasks)
    
    return jsonify({
        'status': 'ok',
        'openrouter_available': openrouter_status,
        'active_tasks_count': active_tasks_count,
        'features': ['streaming_support', 'improved_cancellation', 'openrouter_api']
    })

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'Portal Assistant API is running with OpenRouter integration',
        'endpoints': [
            'POST /api/portal-assistant',
            'GET /api/task-status/<task_id>',
            'POST /api/cancel-task/<task_id>',
            'GET /api/active-tasks',
            'DELETE /api/reset-conversation',
            'GET /api/health'
        ],
        'features': [
            'OpenRouter API integration with phi-4 model',
            'Streaming support for better cancellation',
            'Real-time task status monitoring', 
            'Automatic cleanup of old tasks'
        ]
    })

if __name__ == '__main__':
    print("🚀 Démarrage du serveur Portal Assistant avec OpenRouter...")
    print("🔧 Test de la connexion OpenRouter...")
    test_openrouter_connection()
    app.run(host='0.0.0.0', port=5000, debug=True)