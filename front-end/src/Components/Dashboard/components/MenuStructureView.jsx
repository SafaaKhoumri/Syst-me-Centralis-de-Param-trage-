import { useState, useEffect,useRef } from 'react';
import { ChevronDown, ChevronRight, Pencil, Trash, Plus, Link, FolderOpen, ArrowUp, ArrowDown, MoveVertical } from 'lucide-react';
import { useAxiosInstance } from '../hook/useAxiosInstance';
import { jwtDecode } from 'jwt-decode';
import { SnackbarProvider, useSnackbar } from 'notistack';


export function MenuStructureView() {
  const axiosInstance = useAxiosInstance();
  // État pour les portails disponibles
  const [portails, setPortails] = useState([]);
  const { enqueueSnackbar } = useSnackbar();
  // État pour le portail actif
  const [activePortal, setActivePortal] = useState(1);
  // État pour les menus par portail
  const [allMenus, setAllMenus] = useState({});
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [showModal, setShowModal] = useState(false);
  // Ajout d'une ref pour wrapper le composant scrollable
  const containerRef = useRef(null);

  // New state to track last modified item id
  const [lastModifiedItemId, setLastModifiedItemId] = useState(null);

  // Refs map for menu items
  const itemRefs = useRef({});
  const scrollPosition = useRef(0);
  const [scrollToItem, setScrollToItem] = useState(false);

  // État pour suivre les éléments dépliés
  const [expandedItems, setExpandedItems] = useState({});

  const [modalType, setModalType] = useState('group');
const [editingItem, setEditingItem] = useState(null);
const [parentItem, setParentItem] = useState(null);
const [formData, setFormData] = useState({
  title: '',
  url: '',
  active: true,
  menuOrder: 1,
  createdBy: ''
});

  // Ajout des états pour le drag and drop de groupe à groupe
  const [draggedItem, setDraggedItem] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);

  const saveScrollPosition = () => {
    if (containerRef.current) {
      scrollPosition.current = containerRef.current.scrollTop;
    }
  };
  useEffect(() => {
    // Si on ne scroll pas vers un item précis, on restaure la position précédente
    if (!lastModifiedItemId && containerRef.current) {
      containerRef.current.scrollTop = scrollPosition.current;
    }
  }, [allMenus, lastModifiedItemId]);

  useEffect(()=>{
    console.log("allMenus : ",allMenus)
  },[allMenus])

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
        setPortails(response.data);
      })
      .catch(err => {
        setError('Impossible de récupérer les portails. Veuillez réessayer plus tard.');
      });
    axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(response.data);
    
    });
  }, [axiosInstance]);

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

  // Expand parents of an item to ensure visibility
  const expandParents = (itemId, menus) => {
    const parentsToExpand = {};

    const findParents = (items, targetId, parents = []) => {
      for (const item of items) {
        if (item.id === targetId) {
          parents.forEach(p => {
            parentsToExpand[p] = true;
          });
          return true;
        }
        if (item.sous_menus && item.sous_menus.length > 0) {
          if (findParents(item.sous_menus, targetId, [...parents, item.id])) {
            return true;
          }
        }
      }
      return false;
    };

    if (menus && menus[activePortal]) {
      findParents(menus[activePortal], itemId);
    }

    setExpandedItems(prev => ({ ...prev, ...parentsToExpand }));
  };

  // Scroll to last modified item after menus update
  useEffect(() => {
    if (lastModifiedItemId && itemRefs.current[lastModifiedItemId]) {
      expandParents(lastModifiedItemId, allMenus);
      setTimeout(() => {
        if (scrollToItem) {
          const element = itemRefs.current[lastModifiedItemId];
          if (element && element.scrollIntoView) {
            element.scrollIntoView({ behavior: 'auto', block: 'center' });
          }
        } else if (containerRef.current) {
          // Restaure la position précédente
          containerRef.current.scrollTop = scrollPosition.current;
        }
      }, 100);
    }
  }, [allMenus, lastModifiedItemId, scrollToItem]);

  // Fonction pour basculer l'état déplié d'un élément
  const toggleExpand = (id) => {
    saveScrollPosition(); // Sauvegarde la position avant d'ouvrir/fermer

    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));

    // Restaure la position juste après le changement d'état
    setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = scrollPosition.current;
      }
    }, 0);
  };

  // Fonction pour afficher le sélecteur de type (menu ou groupe)
  const handleAddClick = (parent = null) => {
    saveScrollPosition();
    if (!parent) {
      setModalType('group');
      setEditingItem(null);
      setParentItem(null);

      const nextOrder = allMenus[activePortal].length > 0
        ? Math.max(...allMenus[activePortal].map(item => item.menuOrder || 0)) + 1
        : 1;

      setFormData({
        title: '',
        url: '',
        active: true,
        menuOrder: nextOrder,
        createdBy: jwtDecode(sessionStorage.getItem('token')).full_name
      });
      setShowModal(true);
    } else {
      setShowTypeSelector(true);
      setParentItem(parent);
    }
    // Restaure la position juste après ouverture du sélecteur
    setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = scrollPosition.current;
      }
    }, 0);
  };

  // Fonction pour choisir le type et ouvrir le formulaire
  const selectItemType = (type) => {
    setModalType(type);
    setEditingItem(null);

    const nextOrder = parentItem.sous_menus && parentItem.sous_menus.length > 0
      ? Math.max(...parentItem.sous_menus.map(item => item.menuOrder || 0)) + 1
      : 1;

    setFormData({
      title: '',
      url: type === 'menu' ? '/' : '',
      active: true,
      menuOrder: nextOrder,
      createdBy: jwtDecode(sessionStorage.getItem('token')).full_name
    });
    setShowTypeSelector(false);
    setShowModal(true);
  };

  // Fonction pour afficher le modal d'édition
  const handleEditItem = (item, type) => {
    setModalType(type);
    setEditingItem(true);
    setFormData({
      id: item.id,
      title: item.title,
      ...(type === 'menu' && item.url ? { url: item.url } : {}),
      active: item.active !== undefined ? item.active : true,
    });
    setShowModal(true);
  };

  // Fonction pour sauvegarder un élément (ajout ou modification)
  const handleSaveItem = async () => {
    saveScrollPosition();
    try {
      let savedItem;
  
      if (editingItem) {
        savedItem = { ...formData };
        await axiosInstance.post(`/groupmenu/update/${formData.id}`, savedItem);
        enqueueSnackbar('La modification a bien été réalisée', { variant: 'success' });
        await axiosInstance.get('/groupmenu/getAll').then(response => {
          setAllMenus(response.data);
          setLastModifiedItemId(formData.id);
        });
      } else {
        savedItem = {
          id: null,
          title: formData.title,
          menuOrder: formData.menuOrder,
          ...(modalType === 'menu' ? {
            groupeMenu: {
              type: "groupMenu",
              id: parentItem.id,
              actif: true,
              menuOrder: parentItem.menuOrder,
              title: parentItem.title,
              parent: parentItem.parent ? parentItem.parent.id : null,
              role: parentItem.role,
              sous_menus: []
            },
            portails: [
              ...(savedItem?.portails || []),
              {
                id: activePortal,
                nom: portails.find(portail => portail.id === activePortal)?.name,
                date_creation: portails.find(portail => portail.id === activePortal)?.date_creation,
                role: portails.find(portail => portail.id === activePortal)?.role,
                groupeMenu: []
              }
            ]
          } : {
            parent: parentItem ? {
              id: parentItem.id,
              type: "groupMenu",
              actif: parentItem.active,
              menuOrder: parentItem.menuOrder,
              title: parentItem.title,
              role: parentItem.role,
              sous_menus: []
            } : null,
          }),
          role: [],
          actif: formData.active,
          type: modalType === 'menu' ? "menu" : "groupMenu",
          ...(modalType === 'menu' ? { url: formData.url } : { sous_menus: [] })
        };
  
        if (modalType === 'menu') {
          await axiosInstance.post('/menu/add', savedItem).then(response => {
            enqueueSnackbar("le menu est bien ajouté", { variant: 'success' });
          });
        } else if (modalType === 'group' && savedItem.parent === null) {
          await axiosInstance.post(`/groupmenu/add?id_portail=${activePortal}`, savedItem).then(response => {
            enqueueSnackbar("le groupe de menu est bien ajouté", { variant: 'success' });
          });
        } else if (modalType === 'group' && savedItem.parent !== null) {
          await axiosInstance.post(`/groupmenu/add`, savedItem).then(response => {
            enqueueSnackbar("le groupe de menu est bien ajouté", { variant: 'success' });
          });
        }
        await axiosInstance.get('/groupmenu/getAll').then(response => {
          setAllMenus(
            response.data
            )
        });
      }
    } catch (error) {
      enqueueSnackbar("Erreur lors de l'enregistrement", { variant: 'error' });
      console.error("Erreur lors de l'enregistrement:", error);
    } finally {
      setShowModal(false);
    }
  };

  // Fonction pour déplacer un élément vers le haut
  const moveItemUp = async (item, parentItems = null) => {
    saveScrollPosition();

    // Préparer les données pour le backend
    item.menuOrder = item.menuOrder - 1; // Ajuster l'ordre pour le backend
    typeof item.parent === 'object' ? item.parent = item.parent.id : null;
    item.parent == undefined ? item.parent = parentItems?.id : null;
    console.log("Données envoyées au backend (REORDER):", item);

    await axiosInstance.post('/groupmenu/moveup', item);
    await axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(
        response.data
        )
      setLastModifiedItemId(item.id);
      setScrollToItem(false);
    });
   
  };
  
  // Fonction pour déplacer un élément vers le bas
  const moveItemDown = async (item, parentItems) => {
    saveScrollPosition();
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
    }

    
    item.menuOrder = item.menuOrder + 1; 
    typeof item.parent === 'object' ? item.parent=item.parent.id : null;
    if(parentItems){
          item.parent == undefined ? item.parent = parentItems.id : null;
    }
    console.log("Données envoyées au backend (REORDER):", item);
    await axiosInstance.post('/groupmenu/movedown', item)
    await axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(
        response.data
        )
      setLastModifiedItemId(item.id);
      setScrollToItem(false);
    })
    
    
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
      console.log("Données envoyées au backend (DELETE):", itemToDelete);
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

  // Nouvelle fonction pour déplacer un item dans un autre groupe
  const moveItemToGroup = async (item, newParent) => {
    saveScrollPosition();
    console.log("moveItemToGroup - item:", item, "newParent:", newParent);
    if (!item || !newParent || item.id === newParent.id) return;
    // Empêcher de déplacer sur soi-même ou ses enfants
    const isDescendant = (parent, childId) => {
      if (!parent.sous_menus) return false;
      for (const sub of parent.sous_menus) {
        if (sub.id === childId) return true;
        if (isDescendant(sub, childId)) return true;
      }
      return false;
    };
    // On bloque seulement si isDescendant(item, newParent.id) === true OU item.id === newParent.id
    if (isDescendant(item, newParent.id) || item.id === newParent.id) return;

    try {
      // Appel API pour déplacer l'élément
      await axiosInstance.post('/groupmenu/moveToParent', {
        itemId: item.id,
        newParentId: newParent.id
      });
      // Rafraîchir la structure des menus
      axiosInstance.get('/groupmenu/getAll').then(response => {
        setAllMenus(response.data)
      });
      enqueueSnackbar('Déplacement effectué avec succès', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar("Erreur lors du déplacement", { variant: 'error' });
    } finally {
      setDraggedItem(null);
      setDropTarget(null);
    }
  };



  // Composant récursif pour afficher les menus
  const MenuItems = ({ items, level = 0, parent = null }) => {
    const sortedItems = [...items].sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));
    return sortedItems.map(item => (
      <div
        key={item.id}
        className="w-full relative"
      >
        <div
          ref={el => { itemRefs.current[item.id] = el; }}
          className={`w-full flex items-center py-3 px-2 border-b border-gray-100 ${level === 0 ? 'bg-gray-50' : ''} ${
            dropTarget && dropTarget.id === item.id ? 'bg-blue-100 border border-blue-400' : ''
          }`}
          style={{ paddingLeft: `${(level * 20) + 8}px` }}
        >
          {/* Zone de drag dédiée */}
          <div
            draggable
            onDragStart={e => {
              e.stopPropagation();
              // Fix universel pour le drag sur tous les navigateurs :
              e.dataTransfer.setData('text/plain', item.id); // <-- AJOUT OBLIGATOIRE
              saveScrollPosition();
              setDraggedItem(item);
              setDropTarget(null);
              console.log("Drag start item:", item);
              setTimeout(() => {
                if (scrollToItem) {
                  const element = itemRefs.current[lastModifiedItemId];
                  if (element && element.scrollIntoView) {
                    element.scrollIntoView({ behavior: 'auto', block: 'center' });
                  }
                } else if (containerRef.current) {
                  // Restaure la position précédente
                  containerRef.current.scrollTop = scrollPosition.current;
                }
              }, 100);
            }}
            onDragOver={e => {
              if (item.sous_menus) {
                e.preventDefault();
                setDropTarget(item);
              }
              const container = containerRef.current;
              const { clientY } = e;
              const { top, bottom } = container.getBoundingClientRect();
              const scrollZone = 40;
              if (clientY - top < scrollZone) {
                container.scrollTop -= 10;
              } else if (bottom - clientY < scrollZone) {
                container.scrollTop += 10;
              }
            }}
            onDragLeave={() => setDropTarget(null)}
            onDrop={e => {
              e.preventDefault();
              if (draggedItem && item.sous_menus) {
                moveItemToGroup(draggedItem, item);
              }
              setDropTarget(null);
            }}
            className="cursor-move mr-2 flex items-center select-none"
            title="Déplacer"
            tabIndex={-1}
            style={{ minWidth: 32, minHeight: 32, justifyContent: 'center' }}
          >
            <MoveVertical size={18} />
          </div>
          {item.sous_menus ? (
            <button
              onClick={e => { e.stopPropagation(); toggleExpand(item.id); }}
              className="mr-2 text-gray-500"
              tabIndex={-1}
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
                Créé par: {typeof item.createdBy === 'object'
                  ? (item.createdBy.full_name || item.createdBy.nom || JSON.stringify(item.createdBy))
                  : item.createdBy}
                {item.active && <span className="text-green-600">| Actif</span>}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={e => { e.stopPropagation(); moveItemUp(item, parent); }}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded"
              title="Déplacer vers le haut"
              tabIndex={-1}
            >
              <ArrowUp size={16} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); moveItemDown(item, parent); }}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded"
              title="Déplacer vers le bas"
              tabIndex={-1}
            >
              <ArrowDown size={16} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); handleEditItem(item, item.url ? 'menu' : 'group'); }}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded"
              tabIndex={-1}
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); handleDeleteItem(item.id, parent?.sous_menus); }}
              className="p-1 text-red-500 hover:bg-red-100 rounded"
              tabIndex={-1}
            >
              <Trash size={16} />
            </button>
            {item.sous_menus && (
              <button
                onClick={e => { e.stopPropagation(); handleAddClick(item); }}
                className="p-1 text-green-600 hover:bg-green-100 rounded"
                title="Ajouter un élément"
                tabIndex={-1}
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
        </div>
      </div>

      {/* Corps avec la liste des menus */}
      <div className="w-full"
      ref={containerRef}
        style={{ maxHeight: '70vh', overflowY: 'auto' }}
        onDragOver={e => {
          // Scroll auto si la souris est proche du haut ou du bas
          const container = containerRef.current;
          const { top, bottom } = container.getBoundingClientRect();
          const scrollZone = 40;
          if (e.clientY - top < scrollZone) {
            container.scrollTop -= 10;
          } else if (bottom - e.clientY < scrollZone) {
            container.scrollTop += 10;
          }
        }}
      > 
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
export default function MenuStructureViewWithSnackbar() {
  return (
    <SnackbarProvider maxSnack={3}>
      <MenuStructureView />
    </SnackbarProvider>
  );
}