import React from "react";
import { Header } from "./components/header";
import { Sidebar } from "./components/sidebar";
import { SidebarProvider } from "./components/SidebarContext";
import { Outlet } from "react-router-dom";



// Composant principal modifié pour utiliser SidebarProvider
export function Main_content() {
  return (
    <SidebarProvider>
      <div className="bg-gray-100 min-h-screen">
        <Header />
        <div className="flex relative">
          <Sidebar />
          <main className="flex-1 p-6 ml-64 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}