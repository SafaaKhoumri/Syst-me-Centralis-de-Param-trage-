import React from "react";


import { Header } from "./components/header";
import { Sidebar } from "./components/sidebar";
import { DashboardHeader } from "./components/dashboardHeader";
import { StatisticsCards } from "./components/statisticsCards";
import { PortailsTable } from "./components/PortailsTable";
import { MenuStructureView } from "./components/MenuStructureView"; 
import{Logout} from './components/Logout';
import { ActivityLog } from "./components/ActivityLog";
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
          <Logout/>
          <ActivityLog />
        </main>
      </div>
    </div>
  );
}


