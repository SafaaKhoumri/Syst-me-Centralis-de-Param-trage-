import React ,{useEffect  ,useState} from "react";
import { DashboardHeader } from "./dashboardHeader";
import { StatisticsCards } from "./statisticsCards";
import { PortailsTable } from "./PortailsTable";
import  MenuStructureViewWithSnackbar  from "./menuStructureViewWithSnackbar";
import { useAxiosInstance } from "../hook/useAxiosInstance";
export function Dashboard(){
    return(
        <>
        <DashboardHeader />
        <StatisticsCards />
        <PortailsTable />
        <MenuStructureViewWithSnackbar/>
        
        </>
        
    )
}