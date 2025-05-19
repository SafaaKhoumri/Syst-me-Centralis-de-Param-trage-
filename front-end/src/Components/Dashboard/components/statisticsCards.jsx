import React, { useState, useEffect } from "react";
import { StatCard } from "./statCard";

export function StatisticsCards() {
  const [stats, setStats] = useState({
    portails: 0,
    menus: 0,
    roles: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        // Récupérer le token depuis sessionStorage
        const token = sessionStorage.getItem('token');
        
        const response = await fetch('http://localhost:8085/api/stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setStats({
            portails: data.portailsCount,
            menus: data.menusCount,
            roles: data.rolesCount
          });
        } else {
          setError('Erreur lors de la récupération des statistiques');
          console.error('Erreur HTTP:', response.status);
        }
      } catch (error) {
        setError('Erreur réseau');
        console.error('Erreur réseau:', error);
      } finally {
        setLoading(false);
      }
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