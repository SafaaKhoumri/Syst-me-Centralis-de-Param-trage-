import React, { useState } from "react";

// Structure des menus
export function MenuStructureView() {
  const [menus, setMenus] = useState([
    {
      id: 1,
      title: "Ressources Humaines",
      createdBy: "Admin Système",
      active: true,
      submenus: [
        { id: 1, title: "Gestion des employés", url: "/rh/employees" },
        {
          id: 2,
          title: "Recrutement",
          submenus: [
            { id: 1, title: "Offres d'emploi", url: "/rh/job-offers" },
            { id: 2, title: "Candidatures", url: "/rh/applications" },
          ],
        },
        { id: 3, title: "Calendrier des congés", url: "/rh/holidays" },
      ],
    },
    {
      id: 2,
      title: "Administration",
      createdBy: "Admin Système",
      active: true,
      submenus: [{ id: 1, title: "Gestion des rôles", url: "/admin/roles" }],
    },
  ]);
  
  const [showMainForm, setShowMainForm] = useState(false);
  const [newMenu, setNewMenu] = useState({ title: "", active: true });

  const handleAddMainMenu = () => {
    if (newMenu.title.trim() === "") return;
    
    const newId = Math.max(...menus.map(m => m.id), 0) + 1;
    setMenus([...menus, {
      id: newId,
      title: newMenu.title,
      createdBy: "Utilisateur Actuel",
      active: newMenu.active,
      submenus: []
    }]);
    
    setNewMenu({ title: "", active: true });
    setShowMainForm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden mt-6">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-medium">Structure des Menus - Portail RH</h3>
        <button 
          className="bg-green-600 text-white px-3 py-1 rounded text-sm flex items-center"
          onClick={() => setShowMainForm(true)}
        >
          <span className="mr-1">+</span>
          Ajouter Menu
        </button>
      </div>
      
      {showMainForm && (
        <div className="p-6 bg-gray-100 border-b">
          <h4 className="font-medium mb-3">Ajouter un nouveau menu</h4>
          <div className="flex flex-col space-y-3">
            <input
              type="text"
              placeholder="Titre du menu"
              className="border rounded p-2"
              value={newMenu.title}
              onChange={(e) => setNewMenu({...newMenu, title: e.target.value})}
            />
            <div className="flex items-center">
              <input
                type="checkbox"
                id="menuActive"
                checked={newMenu.active}
                onChange={(e) => setNewMenu({...newMenu, active: e.target.checked})}
                className="mr-2"
              />
              <label htmlFor="menuActive">Actif</label>
            </div>
            <div className="flex space-x-2">
              <button 
                className="bg-green-600 text-white px-3 py-1 rounded"
                onClick={handleAddMainMenu}
              >
                Enregistrer
              </button>
              <button 
                className="bg-gray-400 text-white px-3 py-1 rounded"
                onClick={() => setShowMainForm(false)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="p-6">
        <ul className="space-y-4">
          {menus.map((menu) => (
            <MenuItem 
              key={menu.id} 
              menu={menu} 
              onUpdate={(updatedMenus) => setMenus(updatedMenus)}
              allMenus={menus}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

function MenuItem({ menu, onUpdate, allMenus }) {
  const [showForm, setShowForm] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newSubmenu, setNewSubmenu] = useState({ title: "", url: "" });
  
  const handleAddSubmenu = () => {
    if (newSubmenu.title.trim() === "") return;
    
    const updatedMenus = allMenus.map(m => {
      if (m.id === menu.id) {
        const newSubId = m.submenus && m.submenus.length > 0 ? 
          Math.max(...m.submenus.map(sm => sm.id)) + 1 : 1;
        
        return {
          ...m,
          submenus: [
            ...(m.submenus || []),
            {
              id: newSubId,
              title: newSubmenu.title,
              url: newSubmenu.url || undefined,
              submenus: !newSubmenu.url ? [] : undefined
            }
          ]
        };
      }
      return m;
    });
    
    onUpdate(updatedMenus);
    setNewSubmenu({ title: "", url: "" });
    setShowForm(false);
  };
  
  const handleDelete = () => {
    const updatedMenus = allMenus.filter(m => m.id !== menu.id);
    onUpdate(updatedMenus);
    setShowConfirm(false);
  };

  return (
    <li className="bg-gray-50 p-4 rounded-lg">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <span className="text-yellow-500 mr-3">📁</span>
          <div>
            <h4 className="font-medium">{menu.title}</h4>
            <p className="text-sm text-gray-500">
              Créé par: {menu.createdBy} | {menu.active ? "Actif" : "Inactif"}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button className="text-green-600 hover:text-green-800">✏️</button>
          <button 
            className="text-red-600 hover:text-red-800"
            onClick={() => setShowConfirm(true)}
          >
            🗑️
          </button>
          <button 
            className="text-blue-600 hover:text-blue-800"
            onClick={() => setShowForm(true)}
          >
            ➕
          </button>
        </div>
      </div>
      
      {showConfirm && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 mb-2">Êtes-vous sûr de vouloir supprimer ce menu et tous ses sous-menus ?</p>
          <div className="flex space-x-2">
            <button 
              className="bg-red-600 text-white px-3 py-1 rounded text-sm"
              onClick={handleDelete}
            >
              Confirmer
            </button>
            <button 
              className="bg-gray-400 text-white px-3 py-1 rounded text-sm"
              onClick={() => setShowConfirm(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}
      
      {showForm && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="font-medium mb-2">Ajouter un sous-menu</h5>
          <div className="flex flex-col space-y-2">
            <input
              type="text"
              placeholder="Titre du sous-menu"
              className="border rounded p-2"
              value={newSubmenu.title}
              onChange={(e) => setNewSubmenu({...newSubmenu, title: e.target.value})}
            />
            <input
              type="text"
              placeholder="URL (laisser vide pour un groupe de sous-menus)"
              className="border rounded p-2"
              value={newSubmenu.url}
              onChange={(e) => setNewSubmenu({...newSubmenu, url: e.target.value})}
            />
            <div className="flex space-x-2">
              <button 
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                onClick={handleAddSubmenu}
              >
                Ajouter
              </button>
              <button 
                className="bg-gray-400 text-white px-3 py-1 rounded text-sm"
                onClick={() => setShowForm(false)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
      
      {menu.submenus && menu.submenus.length > 0 && (
        <ul className="pl-4 mt-4 space-y-3">
          {menu.submenus.map((submenu) => (
            <SubMenuItem 
              key={submenu.id} 
              submenu={submenu} 
              parentMenu={menu}
              onUpdate={onUpdate}
              allMenus={allMenus}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function SubMenuItem({ submenu, parentMenu, onUpdate, allMenus }) {
  const [showForm, setShowForm] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newSubmenu, setNewSubmenu] = useState({ title: "", url: "" });
  
  const handleAddSubSubmenu = () => {
    if (newSubmenu.title.trim() === "") return;
    
    const updatedMenus = allMenus.map(m => {
      if (m.id === parentMenu.id) {
        const updatedSubmenus = updateSubmenuRecursive(m.submenus, submenu.id, newSubmenu);
        return {...m, submenus: updatedSubmenus};
      }
      return m;
    });
    
    onUpdate(updatedMenus);
    setNewSubmenu({ title: "", url: "" });
    setShowForm(false);
  };
  
  const updateSubmenuRecursive = (submenus, targetId, newItem) => {
    return submenus.map(sm => {
      if (sm.id === targetId) {
        // Si ce sous-menu a déjà des sous-menus, ajouter à sa liste
        const existingSubmenus = sm.submenus || [];
        const newId = existingSubmenus.length > 0 ? 
          Math.max(...existingSubmenus.map(s => s.id)) + 1 : 1;
        
        return {
          ...sm,
          submenus: [
            ...existingSubmenus,
            {
              id: newId,
              title: newItem.title,
              url: newItem.url || undefined,
              submenus: !newItem.url ? [] : undefined
            }
          ]
        };
      } else if (sm.submenus) {
        // Chercher récursivement dans les sous-menus
        return {
          ...sm,
          submenus: updateSubmenuRecursive(sm.submenus, targetId, newItem)
        };
      }
      return sm;
    });
  };
  
  const handleDelete = () => {
    const updatedMenus = allMenus.map(m => {
      if (m.id === parentMenu.id) {
        const updatedSubmenus = deleteSubmenuRecursive(m.submenus, submenu.id);
        return {...m, submenus: updatedSubmenus};
      }
      return m;
    });
    
    onUpdate(updatedMenus);
    setShowConfirm(false);
  };
  
  const deleteSubmenuRecursive = (submenus, targetId) => {
    return submenus.filter(sm => {
      if (sm.id === targetId) {
        return false;
      } else if (sm.submenus) {
        sm.submenus = deleteSubmenuRecursive(sm.submenus, targetId);
      }
      return true;
    });
  };

  return (
    <li className="bg-white p-3 rounded-lg border border-gray-200">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <span className="text-blue-500 mr-3">{submenu.url ? "🔗" : "📁"}</span>
          <div>
            <h5 className="font-medium">{submenu.title}</h5>
            {submenu.url && <p className="text-xs text-gray-500">URL: {submenu.url}</p>}
            {!submenu.url && submenu.submenus && (
              <p className="text-xs text-gray-500">Contient {submenu.submenus.length} sous-menus</p>
            )}
          </div>
        </div>
        <div className="flex space-x-2">
          <button className="text-green-600 hover:text-green-800">✏️</button>
          <button 
            className="text-red-600 hover:text-red-800"
            onClick={() => setShowConfirm(true)}
          >
            🗑️
          </button>
          {!submenu.url && (
            <button 
              className="text-blue-600 hover:text-blue-800"
              onClick={() => setShowForm(true)}
            >
              ➕
            </button>
          )}
        </div>
      </div>
      
      {showConfirm && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 mb-2">Êtes-vous sûr de vouloir supprimer ce sous-menu {submenu.submenus && submenu.submenus.length > 0 ? "et tous ses sous-menus" : ""} ?</p>
          <div className="flex space-x-2">
            <button 
              className="bg-red-600 text-white px-3 py-1 rounded text-sm"
              onClick={handleDelete}
            >
              Confirmer
            </button>
            <button 
              className="bg-gray-400 text-white px-3 py-1 rounded text-sm"
              onClick={() => setShowConfirm(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}
      
      {showForm && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="font-medium mb-2">Ajouter un sous-menu</h5>
          <div className="flex flex-col space-y-2">
            <input
              type="text"
              placeholder="Titre du sous-menu"
              className="border rounded p-2"
              value={newSubmenu.title}
              onChange={(e) => setNewSubmenu({...newSubmenu, title: e.target.value})}
            />
            <input
              type="text"
              placeholder="URL (laisser vide pour un groupe de sous-menus)"
              className="border rounded p-2"
              value={newSubmenu.url}
              onChange={(e) => setNewSubmenu({...newSubmenu, url: e.target.value})}
            />
            <div className="flex space-x-2">
              <button 
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                onClick={handleAddSubSubmenu}
              >
                Ajouter
              </button>
              <button 
                className="bg-gray-400 text-white px-3 py-1 rounded text-sm"
                onClick={() => setShowForm(false)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
      
      {submenu.submenus && submenu.submenus.length > 0 && (
        <ul className="pl-4 mt-3 space-y-3">
          {submenu.submenus.map((sub) => (
            <SubMenuItem 
              key={sub.id} 
              submenu={sub}
              parentMenu={parentMenu}
              onUpdate={onUpdate}
              allMenus={allMenus}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default MenuStructureView;