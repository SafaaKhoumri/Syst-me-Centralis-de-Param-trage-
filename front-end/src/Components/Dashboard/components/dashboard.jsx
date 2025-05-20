import React from "react";
import { DashboardHeader } from "./dashboardHeader";
import { StatisticsCards } from "./statisticsCards";
import { PortailsTable } from "./PortailsTable";
import  MenuStructureViewWithSnackbar  from "./menuStructureViewWithSnackbar";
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