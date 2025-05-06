import React, { useState, useEffect } from "react";
import { StatCard } from "./statCard";

export function StatisticsCards() {
  const [stats, setStats] = useState({
    portails: 0,
    menus: 0,
    roles: 0
  });
  
  const [loading, setLoading] = useState(true);

  /*useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        //const response = await fetch('http://localhost:8085/api/stats');
        if (response.ok) {
          const data = await response.json();
          setStats({
            portails: data.portailsCount,
            menus: data.menusCount,
            roles: data.rolesCount
          });
        } else {
          console.error('Erreur lors de la récupération des statistiques');
        }
      } catch (error) {
        console.error('Erreur réseau:', error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchStats();
  }, []);*/

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <StatCard 
        title="Portails" 
        value={loading ? "..." : stats.portails.toString()} 
        icon="⊞" 
        color="indigo" 
      />
      <StatCard 
        title="Menus" 
        value={loading ? "..." : stats.menus.toString()} 
        icon="≡" 
        color="green" 
      />
      <StatCard 
        title="Rôles" 
        value={loading ? "..." : stats.roles.toString()} 
        icon="👥" 
        color="blue" 
      />
    </div>
  );
}