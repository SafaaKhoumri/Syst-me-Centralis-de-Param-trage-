import { useState, useEffect, useRef } from 'react';
import { useSnackbar } from 'notistack';
import { useAxiosInstance } from '../../hook/useAxiosInstance';
import { jwtDecode } from 'jwt-decode';
import DeleteConfirmationModal from '../deleteConfirmatiom';
import MenuHeader from './menuHeader';
import MenuItems from './menuItems';
import TypeSelectorModal from './typeSelectorModal';
import MenuEditModal from './menuEditModal';

function MenuStructureView() {
  const axiosInstance = useAxiosInstance();
  const { enqueueSnackbar } = useSnackbar();
  const [portails, setPortails] = useState([]);
  const [error, setError] = useState(null);
  const [activePortal, setActivePortal] = useState(1);
  const [allMenus, setAllMenus] = useState({});
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const containerRef = useRef(null);
  const [lastModifiedItemId, setLastModifiedItemId] = useState(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const itemRefs = useRef({});
  const scrollPosition = useRef(0);
  const [scrollToItem, setScrollToItem] = useState(false);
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
  const [itemfordelete, setItemfordelete] = useState({ id: '', title: '', type: '' });
  const [draggedItem, setDraggedItem] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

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
    axiosInstance.get('/aut/currentUser').then(response => {
      setCurrentUser(response.data);
    })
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
 /* useEffect(() => {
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
*/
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
    let nextOrder;
    saveScrollPosition();
    if (!parent) {
      setModalType('group');
      setEditingItem(null);
      setParentItem(null);
      if(allMenus[activePortal]?.length > 0){
        nextOrder=Math.max(...allMenus[activePortal].map(item => item.menuOrder || 0)) + 1
      }
      else{
      nextOrder=1;
      }
      setFormData({
        title: '',
        url: '',
        active: true,
        menuOrder: nextOrder,
        createdBy: currentUser ? currentUser.email : ''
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
      createdBy: currentUser ? currentUser.email : ''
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
        console.log("savedItem est :", savedItem);
        await axiosInstance.post(`/groupmenu/update/${formData.id}?id_portail=${activePortal}`, savedItem);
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
          await axiosInstance.post(`/menu/add?id_portail=${activePortal}`, savedItem).then(response => {
            enqueueSnackbar("le menu est bien ajouté", { variant: 'success' });
          });
        } else if (modalType === 'group' && savedItem.parent === null) {
          console.log("le portail actif est :", activePortal);
          await axiosInstance.post(`/groupmenu/add?id_portail=${activePortal}`, savedItem).then(response => {
            enqueueSnackbar("le groupe de menu est bien ajouté", { variant: 'success' });
          });
        } else if (modalType === 'group' && savedItem.parent !== null) {
          console.log("savedItem est :", savedItem);
          await axiosInstance.post(`/groupmenu/add?id_portail=${activePortal}`, savedItem).then(response => {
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

    await axiosInstance.post(`/groupmenu/moveup?id_portail=${activePortal}`, item);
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
    await axiosInstance.post(`/groupmenu/movedown?id_portail=${activePortal}`, item)
    await axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(
        response.data
        )
      setLastModifiedItemId(item.id);
      setScrollToItem(false);
    })
    
    
  };

  // Fonction pour supprimer un élément
  const handleDeleteItem = async (id, parentItems = null) => {
    saveScrollPosition();
    console.log("id est :", id);
    await axiosInstance.delete(`/groupmenu/delete/${id}?id_portail=${activePortal}`);
    axiosInstance.get('/groupmenu/getAll').then(response => {
      setAllMenus(
        response.data
        )
      setLastModifiedItemId(id);
      setScrollToItem(false);
    })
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

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-md shadow-sm">
      <MenuHeader
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        portails={portails}
        handleAddClick={handleAddClick}
      />

      <div
        className="w-full"
        ref={containerRef}
        style={{ maxHeight: '70vh', overflowY: 'auto' }}
        onDragOver={
            e => {
          // Scroll auto si la souris est proche du haut ou du bas
          const container = containerRef.current;
          const { top, bottom } = container.getBoundingClientRect();
          const scrollZone = 40;
          if (e.clientY - top < scrollZone) {
            container.scrollTop -= 10;
          } else if (bottom - e.clientY < scrollZone) {
            container.scrollTop += 10;
          }
        }
        }
      >
        {allMenus[activePortal] && allMenus[activePortal].length > 0 ? (
          <MenuItems
            items={allMenus[activePortal]}
            level={0}
            parent={null}
            expandedItems={expandedItems}
            toggleExpand={toggleExpand}
            moveItemUp={moveItemUp}
            moveItemDown={moveItemDown}
            handleEditItem={handleEditItem}
            setItemfordelete={setItemfordelete}
            setShowDeleteConfirmation={setShowDeleteConfirmation}
            handleAddClick={handleAddClick}
            itemRefs={itemRefs}
            dropTarget={dropTarget}
            draggedItem={draggedItem}
            setDraggedItem={setDraggedItem}
            setDropTarget={setDropTarget}
            moveItemToGroup={moveItemToGroup}
            lastModifiedItemId={lastModifiedItemId}
            scrollToItem={scrollToItem}
            containerRef={containerRef}
            saveScrollPosition={saveScrollPosition}
          />
        ) : (
          <div className="p-6 text-center text-gray-500">
            Aucun menu pour ce portail. Ajoutez un groupe de menu pour commencer.
          </div>
        )}
      </div>

      <TypeSelectorModal
        show={showTypeSelector}
        onCancel={() => setShowTypeSelector(false)}
        onSelect={selectItemType}
      />

      <MenuEditModal
        show={showModal}
        modalType={modalType}
        editingItem={editingItem}
        formData={formData}
        setFormData={setFormData}
        onSave={handleSaveItem}
        onCancel={() => setShowModal(false)}
      />

      {showDeleteConfirmation && (
        <DeleteConfirmationModal
          isOpen={showDeleteConfirmation}
          onClose={() => setShowDeleteConfirmation(false)}
          onConfirm={() => handleDeleteItem(itemfordelete.id)}
          itemName={itemfordelete.title}
          itemType={itemfordelete.type}
        />
      )}
    </div>
  );
}

export default MenuStructureView;