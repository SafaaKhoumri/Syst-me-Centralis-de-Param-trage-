import React from "react";
import { DashboardHeader } from "./dashboardHeader";
import { StatisticsCards } from "./statisticsCards";
import { PortailsTable } from "./portailsTable";
import  MenuStructureViewWithSnackbar  from "./MenuStructureView";
export function Dashboard(){
    return(
        <>
        <DashboardHeader />
        <StatisticsCards />
        <PortailsTable />
        <MenuStructureViewWithSnackbar />
        
        </>
        
    )
}