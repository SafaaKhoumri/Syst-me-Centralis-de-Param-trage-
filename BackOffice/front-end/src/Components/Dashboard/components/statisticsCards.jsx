import React, { useState, useEffect } from "react";
import { StatCard } from "./statCard";
import { useAxiosInstance } from "../hook/useAxiosInstance";

export function StatisticsCards() {
  const axiosInstance = useAxiosInstance();
  const [stats, setStats] = useState({
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
        setLoading(true);
        const response = await axiosInstance.get('/api/stats').then((response) => {
          const data = response.data;
          setStats({
            portails: data.portailsCount,
            menus: data.menusCount,
            roles: data.rolesCount
          });
          setLoading(false);
          console.log('Statistiques récupérées:', data);
        }).catch((error) => {
          setError('Erreur lors de la récupération des statistiques');
          console.error('Erreur HTTP:', response.status);
        });
      
    };
  
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {error && (
        <div className="col-span-3 bg-red-50 p-4 rounded-md text-red-700 border border-red-200">
          {error}
        </div>
      )}
      <StatCard 
        title="Portails" 
        value={loading ? "..." : stats.portails} 
        icon="⊞" 
        color="indigo" 
      />
      <StatCard 
        title="Menus" 
        value={loading ? "..." : stats.menus
} 
        icon="≡" 
        color="green" 
      />
      <StatCard 
        title="Rôles" 
        value={loading ? "..." : stats.roles} 
        icon="👥" 
        color="blue" 
      />
    </div>
  );
}