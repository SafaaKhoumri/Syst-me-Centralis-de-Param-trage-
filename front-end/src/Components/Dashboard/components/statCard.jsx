import React from "react";

// Carte de statistique individuelle
export function StatCard({ title, value, icon }) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">{title}</p>
            <h2 className="text-3xl font-bold">{value}</h2>
          </div>
          <div className="bg-blue-100 p-3 rounded-full">
            <span className="text-blue-600 text-xl">{icon}</span>
          </div>
        </div>
      </div>
    );
  }