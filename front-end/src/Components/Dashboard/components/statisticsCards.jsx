import React from "react";
import {StatCard} from "./statCard";

// Cartes de statistiques
export function StatisticsCards() {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Portails" value="8" icon="⊞" color="indigo" />
        <StatCard title="Menus" value="24" icon="≡" color="green" />
        <StatCard title="Rôles" value="5" icon="👥" color="blue" />
      </div>
    );
  }