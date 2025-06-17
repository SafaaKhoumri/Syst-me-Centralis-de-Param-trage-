// front-end/src/Components/Dashboard/components/PortailsAValider.jsx

import axios from "axios";
import React, { useEffect, useState } from "react";
import createAxiosInstance from "./axiosCustm/axiosConf";

export default function PortailsValidate() {
  const [portails, setPortails] = useState([]);
  const [loading, setLoading] = useState(true);
  const axiosInstance = createAxiosInstance();

  const fetchPortails = async () => {
    setLoading(true);
    await axiosInstance.get("/Portail/en-attente").then((response) => {
        setPortails(response.data);
        setLoading(false);
    });
  };

  useEffect(() => {
    fetchPortails();
  }, []);

  const handleValider = async (id) => {
    await axiosInstance.post(`Portail/valider/${id}`);
    fetchPortails();
  };

  const handleRefuser = async (id) => {
    await axiosInstance.post(`/Portail/refuser/${id}`);
    fetchPortails();
  };

  return (
    <div className="max-w-3xl mx-auto mt-12 bg-white shadow-lg rounded-lg p-8">
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-900">Validation des portails</h2>
      {loading ? (
        <div className="text-center">Chargement...</div>
      ) : portails.length === 0 ? (
        <div className="text-center text-gray-500">Aucun portail en attente de validation.</div>
      ) : (
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 text-left">Nom</th>
              <th className="p-2 text-left">Créé par</th>
              <th className="p-2 text-left">Date création</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {portails.map((p) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="p-2">{p.nom}</td>
                <td className="p-2">{p.utilisateur?.fullname || "?"}</td>
                <td className="p-2">{new Date(p.date_creation).toLocaleString()}</td>
                <td className="p-2 flex gap-2">
                  <button
                    onClick={() => handleValider(p.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition-colors"
                  >
                    Accepter
                  </button>
                  <button
                    onClick={() => handleRefuser(p.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors"
                  >
                    Refuser
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}