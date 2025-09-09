import React from "react";

export function StatCard({ title, value, icon, color }) {
  const getColorClasses = () => {
    switch (color) {
      case 'indigo':
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case 'green':
        return "bg-green-50 text-green-700 border-green-200";
      case 'blue':
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getIconColorClass = () => {
    switch (color) {
      case 'indigo':
        return "bg-indigo-100 text-indigo-700";
      case 'green':
        return "bg-green-100 text-green-700";
      case 'blue':
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className={`p-4 rounded-lg border shadow-sm ${getColorClasses()}`}>
      <div className="flex items-center">
        <div className={`p-3 rounded-full mr-4 ${getIconColorClass()}`}>
          <span className="text-xl">{icon}</span>
        </div>
        <div>
          <h3 className="text-lg font-medium">{title}</h3>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
}