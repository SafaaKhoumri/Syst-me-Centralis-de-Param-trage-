import React, { useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";

export default function DeleteConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  type,
  itemName ,
  itemType
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleConfirm = async () => {
    try {
      setIsDeleting(true);
      await onConfirm();
      setIsDeleting(false);
      setIsSuccess(true);
      
      // Auto-close after showing success message
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      setIsDeleting(false);
      setError(err.message || "Une erreur est survenue lors de la suppression");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden transform transition-all">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-red-100 p-2 rounded-full mr-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Confirmation de suppression</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center py-6">
              <div className="bg-green-100 p-3 rounded-full">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <p className="mt-4 text-center text-gray-600">
                {itemName} a été supprimé avec succès.
              </p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Erreur de suppression</h3>
                  <div className="mt-2 text-sm text-red-700">{error}</div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <p className="text-gray-700 mb-4">
                Êtes-vous sûr de vouloir supprimer le {itemType} {itemName} ?
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Cette action est irréversible et toutes les données associées à cet {itemType} seront définitivement supprimées.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        {!isSuccess && (
          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
                isDeleting 
                  ? "bg-red-400" 
                  : "bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              }`}
            >
              {isDeleting ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Suppression...
                </div>
              ) : (
                "Supprimer"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Example usage:
// 
// const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
// const [itemToDelete, setItemToDelete] = useState(null);
// 
// const handleDelete = async () => {
//   // Call your API to delete the item
//   await deleteItem(itemToDelete.id);
// };
//
// <button onClick={() => {
//   setItemToDelete(item);
//   setIsDeleteModalOpen(true);
// }}>
//   Supprimer
// </button>
//
// <DeleteConfirmationModal
//   isOpen={isDeleteModalOpen}
//   onClose={() => setIsDeleteModalOpen(false)}
//   onConfirm={handleDelete}
//   itemName={itemToDelete?.name || "cet élément"}
//   itemType="menu"
// />