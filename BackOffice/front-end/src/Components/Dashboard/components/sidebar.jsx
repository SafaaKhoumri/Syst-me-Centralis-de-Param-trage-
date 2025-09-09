import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSidebar } from "./SidebarContext";
import { jwtDecode } from "jwt-decode";
import { useAxiosInstance } from "../hook/useAxiosInstance";
import { Eye, EyeOff } from "lucide-react";
import { v4 as uuidv4 } from 'uuid';

export function Sidebar() {
  const axiosInstance = useAxiosInstance();
  const { sidebarOpen } = useSidebar();
  const [role, setRole] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    fullname: "",
    cin: "",
    matricule: "",
    email: "",
    password: "",
    role: "ADMIN"
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ success: null, message: "" });
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    axiosInstance.get('/aut/currentUser').then(response => {
      setRole(response.data.role);
    })
  }, []);

  const sidebarClass = sidebarOpen
    ? "translate-x-0"
    : "-translate-x-full";

  // Fonction de validation du mot de passe
  const validatePassword = (password) => {
    if (password.length < 8) return "Au moins 8 caractères";
    if (!/[A-Z]/.test(password)) return "Au moins une majuscule";
    if (!/[a-z]/.test(password)) return "Au moins une minuscule";
    if (!/[0-9]/.test(password)) return "Au moins un chiffre";
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return "Au moins un caractère spécial";
    return "";
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "password") {
      setPasswordError(validatePassword(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(form);
    setLoading(true);
    setFeedback({ success: null, message: "" });
    // Vérifie le mot de passe avant submit
    const pwdErr = validatePassword(form.password);
    if (pwdErr) {
      setPasswordError(pwdErr);
      setLoading(false);
      return;
    }
    try {
      // Adjust body/headers as per your backend API
      const response = await axiosInstance.post("aut/register", form).then((res) => {
        setFeedback({ success: true, message: "Utilisateur ajouté avec succès." });
        setForm({
          fullname: "",
          cin: "",
          matricule: "",
          email: "",
          password: "",
          role: "ADMIN"
        });
      });
      setLoading(false);
    } catch (error) {
      setFeedback({ success: false, message: "Erreur lors de l'ajout de l'utilisateur." });
      setLoading(false);
    }
  };

  const handleLogout = () => {
    axiosInstance.post("aut/logout")
    navigate("/");
  };

  let i=uuidv4();

  return (
    <>
      <aside className={`bg-gray-800 text-white w-64 p-6 fixed top-16 bottom-0 left-0 overflow-y-auto transition-transform duration-300 ease-in-out ${sidebarClass}`}>
        <nav>
          <div className="mb-8">
            <h2 className="text-lg font-medium mb-4">Gestion</h2>
            <ul>
              <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/dashboard">
                📈 Tableau de bord
              </Link>
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-medium mb-4">Assistance AI</h2>
            <ul>
              <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to={`/homepage/assistantAi/${i}`} >
                🤖 Assistant
              </Link>
            </ul>
          </div>
          <br />
          <div>
            <h2 className="text-lg font-medium mb-4">Configuration</h2>
            <ul>
              <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/journal">
                🗂️ Journal d'activité
              </Link>
            </ul>
            {role === "ADMIN" && (
              <>
                <ul>
                  <button
                    className="flex items-center py-2 px-4 rounded hover:bg-indigo-600 mt-2 w-full text-left"
                    onClick={() => { setShowModal(true); setFeedback({ success: null, message: "" }); }}>
                    ➕ Ajouter un utilisateur
                  </button>
                </ul>
           
                 <ul>
                  <Link className="flex items-center py-2 px-4 rounded hover:bg-indigo-600" to="/homepage/pageValidation">
                  ✅ Validations
                  </Link>
                </ul>
              </>
                )}
                <ul>
                  <button
                    className="flex items-center py-2 px-4 rounded hover:bg-red-600 mt-2 w-full text-left transition"
                    onClick={() => setShowLogoutModal(true)}
                  >
                    ⛓️‍💥 Déconnexion
                  </button>
                </ul>
              
            
          </div>
        </nav>
      </aside>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 transition-all duration-300">
  <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl relative border border-gray-100">
    <button
      className="absolute top-4 right-5 text-gray-400 hover:text-indigo-700 text-2xl transition-colors duration-150"
      onClick={() => setShowModal(false)}
      disabled={loading}
      aria-label="Fermer"
    >
      ×
    </button>
    <h2 className="text-2xl font-extrabold mb-6 text-indigo-700 tracking-tight text-center">
      Ajouter un utilisateur
    </h2>
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
        <input
          type="text"
          name="fullname"
          value={form.fullname}
          onChange={handleInputChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
          required
          placeholder="Entrez le nom complet"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">CIN</label>
          <input
            type="text"
            name="cin"
            value={form.cin}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            required
            placeholder="Numéro CIN"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Matricule</label>
          <input
            type="text"
            name="matricule"
            value={form.matricule}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            required
            placeholder="Matricule"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleInputChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
          required
          placeholder="exemple@email.com"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            required
            placeholder="Mot de passe"
            autoComplete="new-password"
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600"
            onClick={() => setShowPassword((v) => !v)}
            tabIndex={-1}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {passwordError && (
          <div className="text-xs text-red-600 mt-1">{passwordError}</div>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
        <select
          name="role"
          value={form.role}
          onChange={handleInputChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
          required
        >
          <option value="ADMIN">Admin</option>
          <option value="ADJOINT">Adjoint</option>
        </select>
      </div>
      {feedback.message && (
        <div
          className={`text-sm mt-2 px-4 py-2 rounded-lg ${
            feedback.success ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {feedback.message}
        </div>
      )}
      <div className="flex justify-end mt-6">
        <button
          type="submit"
          className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-6 py-2.5 rounded-lg shadow hover:from-indigo-700 hover:to-indigo-600 font-semibold tracking-wide transition-all duration-200 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center">
              <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
              </svg>
              Envoi...
            </span>
          ) : (
            "Ajouter"
          )}
        </button>
      </div>
    </form>
  </div>
</div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-lg relative">
            <button
              className="absolute top-2 right-3 text-gray-400 hover:text-red-700 text-xl"
              onClick={() => setShowLogoutModal(false)}
            >
              ×
            </button>
            <h2 className="text-xl font-bold mb-4 text-red-700">Confirmation</h2>
            <p className="mb-6 text-gray-700">Êtes-vous sûr de vouloir vous déconnecter ?</p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
                onClick={() => setShowLogoutModal(false)}
              >
                Annuler
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                onClick={handleLogout}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}