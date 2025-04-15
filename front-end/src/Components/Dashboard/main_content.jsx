import React from "react";
import { Header } from "./components/header";
import { Sidebar } from "./components/sidebar";
import { DashboardHeader } from "./components/dashboardHeader";
import { StatisticsCards } from "./components/statisticsCards";
import { PortailsTable } from "./components/PortailsTable";

// Composant principal
export function Main_content() {
  return (
    <div className="bg-gray-100 min-h-screen">
      <Header />
      <div className="flex relative">
        <Sidebar />
        <main className="flex-1 p-6 ml-64 overflow-auto">
          <DashboardHeader />
          <StatisticsCards />
          <PortailsTable />
          <MenuStructureView />
        </main>
      </div>
    </div>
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