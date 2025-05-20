import { FolderOpen, Link } from 'lucide-react';

export default function TypeSelectorModal({ show, onCancel, onSelect }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">
          Choisir le type d'élément à ajouter
        </h3>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <button
            onClick={() => onSelect('group')}
            className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-blue-50"
          >
            <FolderOpen size={36} className="text-blue-600 mb-2" />
            <span className="font-medium">Groupe de menus</span>
            <span className="text-xs text-gray-500 mt-1">Sans URL, peut contenir d'autres éléments</span>
          </button>
          <button
            onClick={() => onSelect('menu')}
            className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-blue-50"
          >
            <Link size={36} className="text-green-600 mb-2" />
            <span className="font-medium">Menu simple</span>
            <span className="text-xs text-gray-500 mt-1">Avec URL, élément final</span>
          </button>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}