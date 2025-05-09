import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Pencil, Trash, Plus, Link, FolderOpen, ArrowUp, ArrowDown, MoveVertical } from 'lucide-react';
import axios from 'axios';
import api from '../axiosCustm/axiosConf';
import { useAxiosInstance } from '../hook/useAxiosInstance';

export function MenuStructureView() {
  const axiosInstance = useAxiosInstance();
    // État pour les portails disponibles
    const [portails, setPortails] = useState([
      /*{ id: 1, name: "Portail RH" },
      { id: 2, name: "Portail Finance" },
      { id: 3, name: "Portail IT" }*/
    ]);

    


  // État pour le portail actif
  const [activePortal, setActivePortal] = useState(1);

  // État pour le mode déplacement
  const [moveMode, setMoveMode] = useState(false);
  const [itemToMove, setItemToMove] = useState(null);
  const [dragTarget, setDragTarget] = useState(null);

  // État pour les menus par portail
  const [allMenus, setAllMenus] = useState({
    1: [ // Menus pour Portail RH (id: 1)
      {
        id: 1,
        title: "Ressources Humaines",
        createdBy: "Admin Système",
        active: true,
        menuOrder: 1,
        sous_menus: [
          { id: 5, title: "Gestion des employés", url: "/rh/employees", menuOrder: 1 },
          {
            id: 6,
            title: "Recrutement",
            menuOrder: 2,
            sous_menus: [
              { id: 1, title: "Offres d'emploi", url: "/rh/job-offers", menuOrder: 1 },
              { id: 2, title: "Candidatures", url: "/rh/applications", menuOrder: 2 },
            ],
          },
          { id: 3, title: "Calendrier des congés", url: "/rh/holidays", menuOrder: 3 },
        ],
      },
      {
        id: 7,
        title: "Administration",
        createdBy: "Admin Système",
        active: true,
        menuOrder: 2,
        sous_menus: [{ id: 4, title: "Gestion des rôles", url: "/admin/roles", menuOrder: 1 }],
      },
    ],
    2: [
      // Menus pour Portail Finance (id: 2)
      {
        id: 3,
        title: "Comptabilité",
        createdBy: "Admin Finance",
        active: true,
        menuOrder: 1,
        sous_menus: [
          { id: 5, title: "Factures", url: "/finance/invoices", menuOrder: 1 },
          { id: 6, title: "Rapports", url: "/finance/reports", menuOrder: 2 },
        ],
      }
    ],
    3: [
      // Menus pour Portail IT (id: 3)
      {
        id: 4,
        title: "Assistance",
        createdBy: "Admin IT",
        active: true,
        menuOrder: 1,
        sous_menus: [
          { id: 7, title: "Tickets", url: "/it/tickets", menuOrder: 1 },
          { id: 8, title: "Base de connaissances", url: "/it/knowledge", menuOrder: 2 },
        ],
      }
    ]
  });

  useEffect(() => {
    // Vérifier si un token existe avant de faire la requête
    const token = sessionStorage.getItem('token');
    if (!token) {
      setError('Aucun token trouvé. Veuillez vous connecter.');
    
      return;
    }
    
    // Faire la requête pour récupérer les portails
    axiosInstance.get('/Portail/getAll')
      .then(response => {
        console.log('Données récupérées:', response.data);
        setPortails(response.data);
       
      })
      .catch(err => {
        console.error('Erreur lors de la récupération des portails:', err);
        setError('Impossible de récupérer les portails. Veuillez réessayer plus tard.');
  
      });
      axiosInstance.get('/groupmenu/getAll').then(response => {

        console.log('Données :', response.data);
        setAllMenus(response.data);
      })
      
  }, [axiosInstance]);

  // États pour les modals et formulaires
  const [showModal, setShowModal] = useState(false);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [modalType, setModalType] = useState('menu'); // 'menu' ou 'group'
  const [editingItem, setEditingItem] = useState(null);
  const [parentItem, setParentItem] = useState(null);
  const [formData, setFormData] = useState({ title: '', url: '', menuOrder: 1 });
  
  // État pour suivre les éléments dépliés
  const [expandedItems, setExpandedItems] = useState({});

  // Fonction pour trier les menus par ordre
  useEffect(() => {
    // Trier tous les menus et sous-menus par ordre
    const sortMenusByOrder = () => {
      const newAllMenus = JSON.parse(JSON.stringify(allMenus));
      
      for (const portalId in newAllMenus) {
        // Trier les menus racine
        newAllMenus[portalId].sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
        
        // Fonction récursive pour trier les sous-menus
        const sortSubmenus = (items) => {
          for (let item of items) {
            if (item.sous_menus && item.sous_menus.length > 0) {
              item.sous_menus.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
              sortSubmenus(item.sous_menus);
            }
          }
        };
        
        sortSubmenus(newAllMenus[portalId]);
      }
      
      setAllMenus(newAllMenus);
    };
    
    sortMenusByOrder();
  }, []);

  // Fonction pour basculer l'état déplié d'un élément
  const toggleExpand = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Fonction pour afficher le sélecteur de type (menu ou groupe)
  const handleAddClick = (parent = null) => {
    if (!parent) {
      // À la racine, on ajoute directement un groupe de menu sans sélecteur
      setModalType('group');
      setEditingItem(null);
      setParentItem(null);
      
      // Déterminer l'ordre suivant pour le nouveau groupe
      const nextOrder = allMenus[activePortal].length > 0 
        ? Math.max(...allMenus[activePortal].map(item => item.menuOrder || 0)) + 1 
        : 1;
      
      setFormData({ 
        title: '', 
        url: '',
        active: true,
        menuOrder: nextOrder
      });
      setShowModal(true);
    } else {
      // Dans un sous-menu, on affiche le sélecteur de type
      setShowTypeSelector(true);
      setParentItem(parent);
    }
  };

  // Fonction pour choisir le type et ouvrir le formulaire
  const selectItemType = (type) => {
    setModalType(type);
    setEditingItem(null);
    
    // Déterminer l'ordre suivant pour le nouvel élément dans le parent
    const nextOrder = parentItem.sous_menus && parentItem.sous_menus.length > 0
      ? Math.max(...parentItem.sous_menus.map(item => item.menuOrder || 0)) + 1
      : 1;
    
    setFormData({ 
      title: '', 
      url: type === 'menu' ? '/' : '',
      active: true,
      menuOrder: nextOrder
    });
    setShowTypeSelector(false);
    setShowModal(true);
  };

  // Fonction pour afficher le modal d'édition
  const handleEditItem = (item, type) => {
    setModalType(type);
    setEditingItem(item);
    setFormData({ 
      title: item.title, 
      url: item.url || '',
      active: item.active !== undefined ? item.active : true,
      menuOrder: item.menuOrder || 1
    });
    setShowModal(true);
  };

  // Prépare l'objet à envoyer au backend
  const prepareDataForBackend = (item, action) => {
    const timestamp = new Date().toISOString();
    
    // Structure de base pour toutes les actions
    const requestData = {
      action: action, // 'create', 'update', 'delete', 'reorder'
      timestamp: timestamp,
      portalId: activePortal,
      item: {
        id: item.id,
        title: item.title,
        type: item.url ? 'menu' : 'group',
        menuOrder: item.menuOrder || 1
      }
    };
    
    // Ajouter des propriétés spécifiques en fonction du type
    if (item.url) {
      requestData.item.url = item.url;
    } else {
      requestData.item.active = item.active;
      requestData.item.createdBy = item.createdBy || "Admin Système";  
    }
    
    // Si c'est un sous-menu, ajouter la référence au parent
    if (parentItem && action === 'create') {
      requestData.parentId = parentItem.id;
    }
    
    return requestData;
  };

  // Fonction pour sauvegarder un élément (ajout ou modification)
  const handleSaveItem = () => {
    // Clone des menus actuels
    const newAllMenus = JSON.parse(JSON.stringify(allMenus));
    
    // Objet à sauvegarder
    let savedItem;
    
    if (editingItem) {
      // Mise à jour de l'élément existant
      savedItem = {
        ...editingItem,
        ...formData
      };
      
      updateMenuItemRecursive(newAllMenus[activePortal], editingItem.id, savedItem);
      
      // Préparer et afficher les données pour le backend
      const backendData = prepareDataForBackend(savedItem, 'update');
      console.log("Données envoyées au backend (UPDATE):", backendData);
    } else {
      // Ajout d'un nouvel élément
      savedItem = {
        id: Date.now(), // Générer un nouvel ID unique
        title: formData.title,
        menuOrder: formData.menuOrder,
        ...(modalType === 'menu' ? { url: formData.url } : { sous_menus: [] }),
        ...(modalType === 'group' ? { createdBy: "Admin Système", active: formData.active } : {})
      };
      
      if (!parentItem) {
        // Ajout à la racine
        newAllMenus[activePortal].push(savedItem);
      } else {
        // Ajout comme sous-menu
        addToParentRecursive(newAllMenus[activePortal], parentItem.id, savedItem);
      }
      
      // Préparer et afficher les données pour le backend
      const backendData = prepareDataForBackend(savedItem, 'create');
      console.log("Données envoyées au backend (CREATE):", backendData);
    }
    
    // Trier les menus par ordre
    newAllMenus[activePortal].sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
    
    // Trier récursivement tous les sous-menus
    const sortSubmenus = (items) => {
      for (let item of items) {
        if (item.sous_menus && item.sous_menus.length > 0) {
          item.sous_menus.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
          sortSubmenus(item.sous_menus);
        }
      }
    };
    
    sortSubmenus(newAllMenus[activePortal]);
    
    // Mise à jour de l'état
    setAllMenus(newAllMenus);
    
    // Fermer le modal
    setShowModal(false);
    
    // Log pour afficher le nouvel état des menus
    console.log("Nouveaux menus:", newAllMenus);
  };
  
  // Fonction récursive pour mettre à jour un élément
  const updateMenuItemRecursive = (items, id, updatedItem) => {
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        items[i] = { ...items[i], ...updatedItem };
        return true;
      }
      
      if (items[i].sous_menus) {
        if (updateMenuItemRecursive(items[i].sous_menus, id, updatedItem)) {
          return true;
        }
      }
    }
    return false;
  };
  
  // Fonction récursive pour ajouter à un parent
  const addToParentRecursive = (items, parentId, newItem) => {
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === parentId) {
        if (!items[i].sous_menus) {
          items[i].sous_menus = [];
        }
        items[i].sous_menus.push(newItem);
        return true;
      }
      
      if (items[i].sous_menus) {
        if (addToParentRecursive(items[i].sous_menus, parentId, newItem)) {
          return true;
        }
      }
    }
    return false;
  };

  // Fonction pour déplacer un élément vers le haut
  const moveItemUp = async (item, parentItems = null) => {
    const newAllMenus = JSON.parse(JSON.stringify(allMenus));
    
    if (!parentItems) {
      // Déplacement à la racine
      const rootItems = newAllMenus[activePortal];
      const index = rootItems.findIndex(i => i.id === item.id);
      
      if (index > 0) {
        // Échanger les ordres
        const tempOrdre = rootItems[index].menuOrder;
        rootItems[index].menuOrder = rootItems[index - 1].menuOrder;
        rootItems[index - 1].menuOrder = tempOrdre;
        
        // Trier par ordre
        rootItems.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
      }
    } else {
      // Déplacement dans un sous-menu
      const moveItemUpRecursive = (items) => {
        for (let i = 0; i < items.length; i++) {
          if (items[i].sous_menus) {
            const index = items[i].sous_menus.findIndex(sub => sub.id === item.id);
            
            if (index > 0) {
              // Échanger les ordres
              const tempOrdre = items[i].sous_menus[index].menuOrder;
              items[i].sous_menus[index].menuOrder = items[i].sous_menus[index - 1].menuOrder;
              items[i].sous_menus[index - 1].menuOrder = tempOrdre;
              
              // Trier par ordre
              items[i].sous_menus.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
              return true;
            }
            
            if (moveItemUpRecursive(items[i].sous_menus)) {
              return true;
            }
          }
        }
        return false;
      };
      
      moveItemUpRecursive(newAllMenus[activePortal]);
    }
    
    // Préparer les données pour le backend
    const backendData = prepareDataForBackend(item, 'reorder');
    item.menuOrder = item.menuOrder - 1; // Ajuster l'ordre pour le backend
    typeof item.parent === 'object' ? item.parent=item.parent.id : null;
    console.log("Données envoyées au backend (REORDER):", item);
    await axiosInstance.post('/groupmenu/moveup', item);
    await axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(response.data);
    })
    
    

  };
  
  // Fonction pour déplacer un élément vers le bas
  const moveItemDown = async (item, parentItems = null) => {
    const newAllMenus = JSON.parse(JSON.stringify(allMenus));
    
    if (!parentItems) {
      // Déplacement à la racine
      const rootItems = newAllMenus[activePortal];
      const index = rootItems.findIndex(i => i.id === item.id);
      
      if (index < rootItems.length - 1) {
        // Échanger les ordres
        const tempOrdre = rootItems[index].menuOrder;
        rootItems[index].menuOrder = rootItems[index + 1].menuOrder;
        rootItems[index + 1].menuOrder = tempOrdre;
        
        // Trier par ordre
        rootItems.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
      }
    } else {
      // Déplacement dans un sous-menu
      const moveItemDownRecursive = (items) => {
        for (let i = 0; i < items.length; i++) {
          if (items[i].sous_menus) {
            const index = items[i].sous_menus.findIndex(sub => sub.id === item.id);
            
            if (index !== -1 && index < items[i].sous_menus.length - 1) {
              // Échanger les ordres
              const tempOrdre = items[i].sous_menus[index].menuOrder;
              items[i].sous_menus[index].menuOrder = items[i].sous_menus[index + 1].menuOrder;
              items[i].sous_menus[index + 1].menuOrder = tempOrdre;
              
              // Trier par ordre
              items[i].sous_menus.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
              return true;
            }
            
            if (moveItemDownRecursive(items[i].sous_menus)) {
              return true;
            }
          }
        }
        return false;
      };
      
      moveItemDownRecursive(newAllMenus[activePortal]);
    }
    
    // Préparer les données pour le backend
    const backendData = prepareDataForBackend(item, 'reorder');
    item.menuOrder = item.menuOrder + 1; 
    typeof item.parent === 'object' ? item.parent=item.parent.id : null;
    console.log("Données envoyées au backend (REORDER):", item);
    await axiosInstance.post('/groupmenu/movedown', item)
    await axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(response.data);
    })
    
    
  };

  // Fonctions pour le déplacement par drag & drop
  const startMoveItem = (item) => {
    setMoveMode(true);
    setItemToMove(item);
  };
  
  const handleDragOver = (e, targetItem) => {
    e.preventDefault();
    setDragTarget(targetItem);
  };
  
  const handleDrop = (targetItem, targetParent) => {
    if (!itemToMove || itemToMove.id === targetItem.id) {
      setMoveMode(false);
      setItemToMove(null);
      setDragTarget(null);
      return;
    }
    
    // Clone des menus actuels
    const newAllMenus = JSON.parse(JSON.stringify(allMenus));
    
    // Fonction pour trouver et supprimer l'élément à déplacer
    const findAndRemoveItem = (items, sourceId, parentArr = null) => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id === sourceId) {
          const item = items[i];
          if (parentArr) {
            items.splice(i, 1);
          }
          return item;
        }
        
        if (items[i].sous_menus) {
          const found = findAndRemoveItem(items[i].sous_menus, sourceId, items[i].sous_menus);
          if (found) return found;
        }
      }
      return null;
    };
    
    // Fonction pour insérer l'élément à la nouvelle position
    const insertItemNearTarget = (items, targetId, itemToInsert) => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id === targetId) {
          // Réorganiser les ordres
          const currentOrders = items.map(item => item.menuOrder || 0);
          const targetOrder = items[i].menuOrder || i + 1;
          
          // Incrémenter les ordres des éléments après la cible
          for (let j = 0; j < items.length; j++) {
            if ((items[j].menuOrder || j + 1) >= targetOrder) {
              items[j].menuOrder = (items[j].menuOrder || j + 1) + 1;
            }
          }
          
          // Assigner le nouvel ordre à l'élément déplacé
          itemToInsert.menuOrder = targetOrder;
          
          // Ajouter l'élément à la liste
          items.push(itemToInsert);
          
          // Trier par ordre
          items.sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
          return true;
        }
        
        if (items[i].sous_menus) {
          if (insertItemNearTarget(items[i].sous_menus, targetId, itemToInsert)) {
            return true;
          }
        }
      }
      return false;
    };
    
    // Trouver et supprimer l'élément à déplacer
    const itemToInsert = findAndRemoveItem(newAllMenus[activePortal], itemToMove.id, true);
    
    if (itemToInsert) {
      // Insérer l'élément à la nouvelle position
      insertItemNearTarget(newAllMenus[activePortal], targetItem.id, itemToInsert);
      
      // Préparer les données pour le backend
      const backendData = {
        action: 'move',
        timestamp: new Date().toISOString(),
        portalId: activePortal,
        item: itemToInsert,
        targetId: targetItem.id
      };
      console.log("Données envoyées au backend (MOVE):", backendData);
      
      // Mettre à jour l'état
      setAllMenus(newAllMenus);
    }
    
    // Réinitialiser l'état du mode déplacement
    setMoveMode(false);
    setItemToMove(null);
    setDragTarget(null);
  };

  // Fonction pour supprimer un élément
  const handleDeleteItem = (id, parentItems = null) => {
    const newAllMenus = JSON.parse(JSON.stringify(allMenus));
    
    // Trouver l'élément à supprimer pour préparer les données backend
    let itemToDelete = null;
    
    const findItemById = (items, targetId) => {
      for (const item of items) {
        if (item.id === targetId) {
          return item;
        }
        if (item.sous_menus) {
          const found = findItemById(item.sous_menus, targetId);
          if (found) return found;
        }
      }
      return null;
    };
    
    itemToDelete = findItemById(newAllMenus[activePortal], id);
    
    if (!parentItems) {
      // Suppression à la racine
      newAllMenus[activePortal] = newAllMenus[activePortal].filter(item => item.id !== id);
    } else {
      // Suppression récursive
      deleteItemRecursive(newAllMenus[activePortal], id);
    }
    
    if (itemToDelete) {
      // Préparer et afficher les données pour le backend
      const backendData = prepareDataForBackend(itemToDelete, 'delete');
      console.log("Données envoyées au backend (DELETE):", backendData);
    }
    
    setAllMenus(newAllMenus);
    console.log("Après suppression:", newAllMenus);
  };
  
  // Fonction récursive pour supprimer un élément
  const deleteItemRecursive = (items, id) => {
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        items.splice(i, 1);
        return true;
      }
      
      if (items[i].sous_menus) {
        const submenuIndex = items[i].sous_menus.findIndex(sub => sub.id === id);
        
        if (submenuIndex !== -1) {
          items[i].sous_menus.splice(submenuIndex, 1);
          return true;
        }
        
        if (deleteItemRecursive(items[i].sous_menus, id)) {
          return true;
        }
      }
    }
    return false;
  };

  // Composant récursif pour afficher les menus
  const MenuItems = ({ items, level = 0, parent = null }) => {
    // Trier les éléments par ordre avant de les rendre
    const sortedItems = [...items].sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
    
    return sortedItems.map(item => (
      <div 
        key={item.id} 
        className={`w-full relative ${
          dragTarget && dragTarget.id === item.id ? 'bg-blue-100 border border-blue-400' : ''
        }`}
        draggable={moveMode}
        onDragOver={(e) => handleDragOver(e, item)}
        onDrop={() => handleDrop(item, parent)}
      >
        <div 
          className={`w-full flex items-center py-3 px-2 border-b border-gray-100 ${
            level === 0 ? 'bg-gray-50' : ''
          } ${
            itemToMove && itemToMove.id === item.id ? 'bg-green-100' : ''
          }`}
          style={{ paddingLeft: `${(level * 20) + 8}px` }}
        >
          {item.sous_menus ? (
            <button 
              onClick={() => toggleExpand(item.id)}
              className="mr-2 text-gray-500"
            >
              {expandedItems[item.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </button>
          ) : (
            <Link size={18} className="mr-2 text-gray-500" />
          )}
          
          <div className="flex-grow">
            <div className="font-medium text-gray-800">
              {item.title}
              <span className="ml-2 text-xs text-gray-500">(Ordre: {item.menuOrder || 'Non défini'})</span>
            </div>
            {item.url && <div className="text-xs text-gray-500">URL: {item.url}</div>}
            {item.createdBy && (
              <div className="text-xs text-gray-500">
                Créé par: {item.createdBy} {item.active && <span className="text-green-600">| Actif</span>}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => moveItemUp(item, parent?.sous_menus)}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded"
              title="Déplacer vers le haut"
            >
              <ArrowUp size={16} />
            </button>
            <button 
              onClick={() => moveItemDown(item, parent?.sous_menus)}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded"
              title="Déplacer vers le bas"
            >
              <ArrowDown size={16} />
            </button>
            <button 
              onClick={() => startMoveItem(item)}
              className={`p-1 hover:bg-blue-100 rounded ${moveMode && itemToMove?.id === item.id ? 'bg-green-200 text-green-700' : 'text-blue-500'}`}
              title="Déplacer par glisser-déposer"
            >
              <MoveVertical size={16} />
            </button>
            <button 
              onClick={() => handleEditItem(item, item.url ? 'menu' : 'group')}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded"
            >
              <Pencil size={16} />
            </button>
            <button 
              onClick={() => handleDeleteItem(item.id, parent?.sous_menus)}
              className="p-1 text-red-500 hover:bg-red-100 rounded"
            >
              <Trash size={16} />
            </button>
            {item.sous_menus && (
              <button 
                onClick={() => handleAddClick(item)}
                className="p-1 text-green-600 hover:bg-green-100 rounded"
                title="Ajouter un élément"
              >
                <Plus size={16} />
              </button>
            )}
          </div>
        </div>
        
        {item.sous_menus && expandedItems[item.id] && (
          <div className="w-full">
            <MenuItems items={item.sous_menus} level={level + 1} parent={item} />
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-md shadow-sm">
      {/* En-tête */}
      <div className="flex justify-between items-center p-4 border-b">
        <div className="text-lg font-semibold">Structure des Menus</div>
        
        <div className="flex items-center">
          <div className="relative">
            <select
              value={activePortal}
              onChange={(e) => setActivePortal(Number(e.target.value))}
              className="appearance-none border rounded-md px-4 py-2 pr-8 bg-white"
            >
              {portails.map(portail => (
                <option key={portail.id} value={portail.id}>
                  {portail.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-2 top-3 text-gray-500 pointer-events-none" />
          </div>
          
          <button 
            onClick={() => handleAddClick()}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded-md flex items-center"
          >
            <Plus size={16} className="mr-1" /> Ajouter Groupe Menu
          </button>
          
          {moveMode && (
            <button 
              onClick={() => {
                setMoveMode(false);
                setItemToMove(null);
              }}
              className="ml-4 px-4 py-2 bg-red-500 text-white rounded-md"
            >
              Annuler le déplacement
            </button>
          )}
        </div>
      </div>

      {/* Notification en mode déplacement */}
      {moveMode && (
        <div className="p-3 bg-yellow-100 border-b border-yellow-300 text-center text-yellow-800">
          <strong>Mode déplacement actif:</strong> Faites glisser "{itemToMove?.title}" vers un autre emplacement, puis déposez-le pour le déplacer.
        </div>
      )}
      {/* Corps avec la liste des menus */}
      <div className="w-full">
        {allMenus[activePortal] && allMenus[activePortal].length > 0 ? (
          <MenuItems items={allMenus[activePortal]} />
        ) : (
          <div className="p-6 text-center text-gray-500">
            Aucun menu pour ce portail. Ajoutez un groupe de menu pour commencer.
          </div>
        )}
      </div>

      {/* Modal pour sélectionner le type (menu ou groupe) */}
      {showTypeSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              Choisir le type d'élément à ajouter
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mt-4">
              <button
                onClick={() => selectItemType('group')}
                className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-blue-50"
              >
                <FolderOpen size={36} className="text-blue-600 mb-2" />
                <span className="font-medium">Groupe de menus</span>
                <span className="text-xs text-gray-500 mt-1">Sans URL, peut contenir d'autres éléments</span>
              </button>
              
              <button
                onClick={() => selectItemType('menu')}
                className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-blue-50"
              >
                <Link size={36} className="text-green-600 mb-2" />
                <span className="font-medium">Menu simple</span>
                <span className="text-xs text-gray-500 mt-1">Avec URL, élément final</span>
              </button>
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowTypeSelector(false)}
                className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal pour ajouter/modifier un menu */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingItem ? 'Modifier' : 'Ajouter'} un {modalType === 'menu' ? 'menu' : 'groupe de menus'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Titre
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              
              {modalType === 'menu' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL
                  </label>
                  <input
                    type="text"
                    value={formData.url}
                    onChange={(e) => setFormData({...formData, url: e.target.value})}
                    className="w-full border rounded-md px-3 py-2"
                  />
                </div>
              )}
              
              
              
              {modalType === 'group' && (
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="active"
                    checked={formData.active || false}
                    onChange={(e) => setFormData({...formData, active: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="active" className="text-sm text-gray-700">
                    Actif
                  </label>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveItem}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}