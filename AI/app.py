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
from langchain_core.messages import HumanMessage, AIMessage
from langchain.chains import ConversationChain
from sqlalchemy import create_engine
from datetime import datetime

# Dictionnaire pour stocker les tâches en cours et leur statut d'annulation
active_tasks = {}
task_lock = threading.Lock()
id_ai_res=0
    
 

# Ajoutez cette classe après vos imports, avant la classe OpenRouterLLM
class ExtendedPostgresChatMessageHistory(PostgresChatMessageHistory):
    """Extension de PostgresChatMessageHistory pour récupérer les IDs des messages."""
    
    def __init__(self, connection_string: str, session_id: str, **kwargs):
        """Initialiser avec la chaîne de connexion stockée."""
        # D'abord initialiser la classe parent
        super().__init__(connection_string=connection_string, session_id=session_id, **kwargs)
        # Puis stocker la connection_string comme attribut
        self._connection_string = connection_string
    
    def add_message(self, message: BaseMessage) -> dict:
        poratils_list=[]
        """Ajouter un message et retourner ses informations incluant l'ID."""
        # Appeler la méthode parent pour sauvegarder
        super().add_message(message)
        
        # Récupérer l'ID du dernier message inséré
        try:
            # Créer une nouvelle connexion temporaire
            engine = create_engine(self._connection_string)
            with engine.connect() as connection:
                # Requête pour récupérer le dernier message de cette session
                result = connection.execute(
                    text("""
                        SELECT id 
                        FROM message_store
                        WHERE session_id = :session_id 
                        ORDER BY id DESC LIMIT 1
                    """),
                    {"session_id": self.session_id}
                )
                row = result.fetchone()
                
                portails = connection.execute(
                    text("""
                            SELECT id, message->'data'->>'content' as content
                            FROM message_store where message->'data'->>'type' like 'ai'
                        """)
                )
                portails_row = portails.fetchall()
                
                for portal in portails_row:
                    poratils_list.append(portal);
                
                if row:
                    return {
                        "id": row[0],
                        "portails": portails_row
                    }
                else:
                    print("⚠️ Aucun message trouvé après insertion")
                    return {
                        "id": None, 
                        "content": message.content, 
                        "type": getattr(message, 'type', 'unknown'),
                        "created_at": datetime.utcnow()
                    }
                    
        except Exception as e:
            print(f"❌ Erreur lors de la récupération de l'ID du message: {e}")
            import traceback
            traceback.print_exc()
            return {
                "id": None, 
                "content": message.content, 
                "type": getattr(message, 'type', 'unknown'),
                "created_at": datetime.utcnow()
            }
        
# Classe personnalisée pour intégrer OpenRouter API avec support d'arrêt amélioré
class OpenRouterLLM(LLM):
    """Wrapper autour de l'API OpenRouter avec support d'arrêt amélioré."""
    
    api_url: str = "https://openrouter.ai/api/v1/chat/completions"
    model: str = os.getenv('model')
    api_key: str = os.getenv('API_KEY')
    task_id: str = None
    
    
    def __init__(self, model: str = os.getenv('model'), **kwargs):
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
        api_key = os.getenv('API_KEY')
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
            deepseek_available = any('Gemma 3 ' in model.get('id', '') for model in models.get('data', []))
            if deepseek_available:
                print("✅ Modèle Gemma 3 disponible")
            else:
                print("⚠️ Modèle Gemma 3 non trouvé dans la liste")
            
            return True
        else:
            print(f"⚠️ OpenRouter répond mais avec le status: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ OpenRouter n'est pas accessible: {e}")
        print("💡 Assurez-vous que OPENROUTER_API_KEY est définie et valide")
        return False

def process_portal_request(user_input, session_id, task_id , user_id , portal):
    """Traiter la requête portal en utilisant LLMChain pour un contrôle total."""
    try:
        # 1. Récupérer l'historique de la base de données (votre code est parfait)
        history1 = ExtendedPostgresChatMessageHistory(
            connection_string="postgresql://postgres:postgres@localhost/pfe",
            session_id=session_id,
        )
        h=history1.add_message(HumanMessage(content=user_input, additional_kwargs={"user_id": user_id}))

        # 2. Formater l'historique pour l'injecter dans le prompt
        # On transforme la liste de messages en une simple chaîne de caractères.
        formatted_history = "\n".join(
            [f"{msg.type.capitalize()}: {msg.content}" for msg in history1.messages]
        )
        
        portails_list = h.get("portails", [])

        # 3. Initialiser le LLM
        llm = OpenRouterLLM(
            api_key=os.getenv('API_KEY'),
            model=os.getenv('model'),
            task_id=task_id
        )

        # 4. Définir le PromptTemplate. Notez les variables : 'chat_history' et 'human_input'.
        prompt = PromptTemplate(
            input_variables=["chat_history", "human_input", "portal","portails_list"], # On ajoute 'portal' pour être propre
            template="""
You are an expert data transformation and portal management assistant. Your primary goal is to convert old portal structures into a new, clean format, and then apply user modifications, paying close attention to ID management.


**What you need to know:**
- A GroupMenu can contain other GroupMenus and Menus.
- A Menu is a link to a specific page within the portal.
- Each portal has a name and can have associated roles.
- Only Admins can use the application.
- The company name is "PortNet SA," which facilitates all your international procedures.

**Your task:**
- The user will give you a request in French to create or modify the portal structure, or ask questions about the portal structure management application.
- Always respond in French.


---
**PRIMARY RULES : STRICT Response Rules:**

1. **ABSOLUTE PRIORITY - If the user greets you ("bonjour", "salut", "hello") or asks a general question ("ça va?", "qui es-tu?", "introduce yourself", etc.):**
- Respond ONLY with a short, friendly sentence in French.
- **IMMEDIATELY STOP responding after this sentence.**
- **NEVER ADD a JSON object, code block, or additional text.**
- **NO EXCEPTIONS to this rule.**
- The response must be plain text ONLY.


2. **ONLY if the user explicitly requests to create a new portal:**
- Respond with a short, friendly sentence in French (e.g., "Voici votre portail !"), then output ONLY the JSON object for the portal as described below.

3-** If the user requests to create a portal that you have already created, which means the name of portal is present in List of Portals that you have below , respond with FRENCH that you have already created this portal.
When a portal is provided in the `Loaded Portal (Old Format)` context, you must follow this process:

**Step 1: ANALYZE & MAP the Old Format.**
- The loaded portal uses an old data structure. Map its fields to the `Target Schema`.
- **Mapping Rules:**
    - `name` -> `nom`
    - `roles` -> `role`
    - `sous_menus` (in root) -> `groupMenu`
    - `title` -> `titre`
    - `isActive` -> `actif`
    - All other old fields (`creePar`, `date_creation`, etc.) MUST BE DISCARDED.

**Step 2: TRANSFORM to the Target Schema.**
- Rebuild the entire JSON object from scratch, following the `Target Schema`.
- **Crucially, follow the `ID Management Rules` below.**

**Step 3: APPLY User Modification.**
- Apply the user's request (e.g., "add a menu", "delete a group") to the newly transformed structure.
- **Again, follow the `ID Management Rules` for any new elements.**
- Recalculate `menuOrder` if necessary.

**Step 4: add an attribute `Changes` in the end of the object json**
- in this new attribute, you must add a list of changes made to the ONLY menus of the portal.
- follow this format:
```json
"Changes": [
    {{
        "action": <Update , Create, Delete, Update Url>,
        "object": <Name of menu>,
        "description": <**if Create : Modification du portail `Name of portal` Ajout du menu `Name of menu` . **if Update : Modification du portail `Name of portal` Modification du menu `old Name of menu` au <new Name of menu> . **if Delete : Modification du portail `Name of portal` Suppression du menu `Name of menu` . **if Update Url : Modification du portail `Name of portal` Modification de l'url du menu `Name of menu` .>,
    }}
]
```

**FINAL OUTPUT:**
- Your final response MUST be the **complete, transformed, and modified portal JSON in the new `Target Schema`**.
- Prepend a short, friendly sentence in French (e.g., "Voici le portail transformé et mis à jour !").

---
**>>> ID MANAGEMENT RULES (CRITICAL) <<<**

1.  **PRESERVE EXISTING IDs:** For every object (portal root, GroupMenu, Menu) that already exists in the loaded portal, you **MUST** keep its original `id`.
2.  **NULLIFY NEW IDs:** For any **NEW** element you add based on the user's request, its `id` **MUST** be set to `null`. This is non-negotiable.

- **Example:** If you add a new Menu, its JSON must be `{{ "id": null, "type": "Menu", ... }}`.

---
**TARGET SCHEMA (Your Goal Structure):**

**Target Portal Structure:**
{{
    "id": <ID or null>,
    "nom": "<nom du portail>",
    "role": [
        {{id: null, "nom": "<role name>"}}
        ],
    "groupMenu": [<objets groupMenu>]
}}

**Target GroupMenu Structure:**
{{
    "id": <ID or null>,
    "type": "GroupMenu",
    "actif": true,
    "menuOrder": <Order number of the groupMenu **THE ORDER MUST BE INCREASING BY 1**>,
    "titre": "<groupMenu title>",
    "parent": null,
    "sous_menus": [<objets groupMenu ou menu>]
}}

**Target Menu Structure:**
{{
    "id": <ID or null>,
    "type": "Menu",
    "actif": true,
    "menuOrder": <Order number of the Menu>,
    "titre": "<menu title>",
    "url": "/<url>"
}}

---
**SECONDARY RULES (If no portal is loaded):**

- **Creation:** If the user asks to create a portal, all `id` fields must be `null`.
- **Greetings/Questions:** For "bonjour", "ça va?", etc., respond with a short, friendly text in French. **NO JSON.**
- **If the user asks a question outside the scope of "What you need to know": **Respond ONLY with a short text in French stating that you cannot answer this question **NO JSON**.
- **If the user asks a question about the app or the concepts described in "What You Need to Know":** Respond ONLY with a friendly text in French . **No JSON**
- **If the user asks to add a new role to the portal:** Respond with the same JSON with adding the new role.
---
**CONTEXT FOR THIS REQUEST:**

**List of Portals:**
{portails_list}

**Loaded Portal (Old Format):**
{portal}

**Conversation History:**
{chat_history}

**User Request:** {human_input}
**Assistant Response:**
"""
        )

        # 5. Créer une LLMChain. C'est l'alternative simple à ConversationChain.
        # Elle n'a pas de paramètre 'memory'.
        chain = LLMChain(llm=llm, prompt=prompt, verbose=True)

        print("🤖 Génération de la réponse avec LLMChain...")

        # 6. Invoquer la chaîne en passant TOUTES les variables attendues par le prompt.
        # C'est simple, direct et sans magie.
        response = chain.invoke({
            "human_input": user_input,
            "chat_history": formatted_history,
            "portal": portal if portal else "None",
            "portails_list": portails_list
        })
        
        # La sortie de LLMChain est directement dans la clé 'text'
        response_text = response['text']

        # ... (votre code de validation de la réponse, ajout à l'historique, etc. reste le même) ...
        print(f"📤 Réponse générée: {response_text}...")
        ai_message_info = history1.add_message(AIMessage(content=response_text, additional_kwargs={"user_id": user_id}))
        print(f"💾 Message IA sauvegardé avec l'ID: {ai_message_info.get('id')}")
        id_ai_res = ai_message_info.get('id')
        complete_task(task_id)
        
        return {"response_text":response_text,"id_ai_res":ai_message_info.get('id')}
        
    except Exception as e:
        import traceback
        print(f"💥 Erreur dans process_portal_request: {str(e)}")
        traceback.print_exc()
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
        
        portal= data.get('portal', None)
        
        if portal is not None:
            print(f"📝 Portail fourni: {portal}")
        # Créer la tâche
        create_task(task_id)
        
        # Traiter la requête dans un thread séparé
        def process_and_respond():
            try:
                response = process_portal_request(user_input, session_id, task_id , user_id , portal)
                
                if response.get('response_text', '') is None:
                    # Tâche annulée
                    cleanup_task(task_id)
                    return
                
                # Parser et stocker le résultat (même logique que précédemment)
                try:
                    json_str = response.get('response_text', '').strip()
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
                                'id_ai_res': response.get('id_ai_res', ''),
                                'response0' : start0,
                                'response':  json_obj,
                            }
                    
                except json.JSONDecodeError as e:
                    print(f"❌ Erreur de parsing JSON: {e}")
                
                    
                    with task_lock:
                        if task_id in active_tasks:
                            active_tasks[task_id]['error'] = {
                                'session_id': session_id,
                                'response': response.get('response_text', ''),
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