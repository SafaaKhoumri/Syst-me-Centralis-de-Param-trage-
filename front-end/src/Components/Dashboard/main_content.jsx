import React from "react";

// Composant principal
export function Main_content() {
  return (
    <div className="bg-gray-100 min-h-screen">
      <Header />
      <div className="flex relative">
        <Sidebar />
        <MainContent />
      </div>
    </div>
  );
}

// Header - fixé en haut
function Header() {
  return (
    <header className="bg-indigo-700 text-white h-16 flex items-center px-6 shadow-md sticky top-0 z-10">
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center">
          <span className="text-xl mr-3">☰</span>
          <h1 className="text-xl font-bold">GestPortail Admin</h1>
        </div>
        <div className="flex items-center">
          <span className="mr-4">Admin User</span>
          <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
            <span>👤</span>
          </div>
        </div>
      </div>
    </header>
  );
}

// Sidebar - fixée sur le côté pendant le défilement
function Sidebar() {
  return (
    <aside className="bg-gray-800 text-white w-64 p-6 fixed top-16 bottom-0 left-0 overflow-y-auto">
      <nav>
        <div className="mb-8">
          <h2 className="text-lg font-medium mb-4">Gestion</h2>
          <ul>
            <NavItem href="#dashboard" icon="🏠" label="Tableau de bord" active />
            <NavItem href="#portails" icon="⊞" label="Portails" />
            <NavItem href="#menus" icon="≡" label="Menus" />
            <NavItem href="#roles" icon="👥" label="Rôles" />
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-medium mb-4">Configuration</h2>
          <ul>
            <NavItem href="#journal" icon="🕒" label="Journal d'activité" />
            <NavItem href="#settings" icon="⚙️" label="Paramètres" />
          </ul>
        </div>
      </nav>
    </aside>
  );
}

// Item de navigation
function NavItem({ href, icon, label, active = false }) {
  return (
    <li className="mb-2">
      <a
        href={href}
        className={`flex items-center py-2 px-4 rounded hover:bg-indigo-600 ${
          active ? "bg-indigo-700" : ""
        }`}
      >
        <span className="mr-3">{icon}</span>
        <span>{label}</span>
      </a>
    </li>
  );
}

// Contenu principal - décalé pour laisser de la place au menu fixe
function MainContent() {
  return (
    <main className="flex-1 p-6 ml-64 overflow-auto">
      <DashboardHeader />
      <StatisticsCards />
      <PortalsTable />
      <MenuStructureView />
    </main>
  );
}

// En-tête du tableau de bord
function DashboardHeader() {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold mb-4">Gestion des Portails</h1>
      <div className="flex justify-between items-center">
        <p className="text-gray-600">Vue d'ensemble des portails et menus disponibles.</p>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center">
          <span className="mr-2">+</span>
          Nouveau Portail
        </button>
      </div>
    </div>
  );
}

// Cartes de statistiques
function StatisticsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <StatCard title="Portails" value="8" icon="⊞" color="indigo" />
      <StatCard title="Menus" value="24" icon="≡" color="green" />
      <StatCard title="Rôles" value="5" icon="👥" color="blue" />
    </div>
  );
}

// Carte de statistique individuelle
function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500">{title}</p>
          <h2 className="text-3xl font-bold">{value}</h2>
        </div>
        <div className="bg-blue-100 p-3 rounded-full">
          <span className="text-blue-600 text-xl">{icon}</span>
        </div>
      </div>
    </div>
  );
}

// Tableau des portails
function PortalsTable() {
  const portals = [
    { id: 1, name: "Portail RH", roles: ["RH", "Admin"], menus: 5, createdBy: "Admin Système", date: "10/04/2025" },
    { id: 2, name: "Portail Finance", roles: ["Finance", "Admin"], menus: 7, createdBy: "Admin Finance", date: "08/04/2025" },
    { id: 3, name: "Portail IT", roles: ["IT", "Technicien"], menus: 8, createdBy: "Admin Système", date: "12/04/2025" },
  ];

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-medium">Liste des Portails</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôles</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Menus</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Créé par</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date création</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {portals.map((portal) => (
              <PortalRow key={portal.id} portal={portal} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Ligne du tableau des portails
function PortalRow({ portal }) {
  return (
    <tr>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.id}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {portal.roles.map((role, index) => (
          <span key={index} className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 mr-1">
            {role}
          </span>
        ))}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.menus}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.createdBy}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{portal.date}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        <div className="flex space-x-2">
          <button className="text-blue-600 hover:text-blue-800">👁️</button>
          <button className="text-green-600 hover:text-green-800">✏️</button>
          <button className="text-red-600 hover:text-red-800">🗑️</button>
        </div>
      </td>
    </tr>
  );
}

// Structure des menus
function MenuStructureView() {
  const menus = [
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
  ];

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-medium">Structure des Menus - Portail RH</h3>
        <button className="bg-green-600 text-white px-3 py-1 rounded text-sm flex items-center">
          <span className="mr-1">+</span>
          Ajouter Menu
        </button>
      </div>
      <div className="p-6">
        <ul className="space-y-4">
          {menus.map((menu) => (
            <MenuItem key={menu.id} menu={menu} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// Élément de menu
function MenuItem({ menu }) {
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
          <button className="text-red-600 hover:text-red-800">🗑️</button>
          <button className="text-blue-600 hover:text-blue-800">➕</button>
        </div>
      </div>
      {menu.submenus && (
        <ul className="pl-4 mt-4 space-y-3">
          {menu.submenus.map((submenu) => (
            <SubMenuItem key={submenu.id} submenu={submenu} />
          ))}
        </ul>
      )}
    </li>
  );
}

// Sous-élément de menu
function SubMenuItem({ submenu }) {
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
          <button className="text-red-600 hover:text-red-800">🗑️</button>
          {!submenu.url && submenu.submenus && (
            <button className="text-blue-600 hover:text-blue-800">➕</button>
          )}
        </div>
      </div>
      {submenu.submenus && (
        <ul className="pl-4 mt-3 space-y-3">
          {submenu.submenus.map((sub) => (
            <SubMenuItem key={sub.id} submenu={sub} />
          ))}
        </ul>
      )}
    </li>
  );
}