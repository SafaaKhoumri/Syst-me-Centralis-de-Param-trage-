import { ChevronDown, Plus } from 'lucide-react';

export default function MenuHeader({ activePortal, setActivePortal, portails, handleAddClick }) {
  return (
    <div className="flex justify-between items-center p-4 border-b">
      <div className="text-lg font-semibold">Structure des Menus</div>
      <div className="flex items-center">
        <div className="relative">
          <select
            value={activePortal}
            onChange={(e) => setActivePortal(Number(e.target.value))}
            className="appearance-none border rounded-md px-4 py-2 pr-8 bg-white"
          >
            {Array.from(portails).map(portail => (
              <option key={portail.id} value={portail.id}>
                {portail.name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-2 top-3 text-gray-500 pointer-events-none" />
        </div>
        <button
          onClick={() => handleAddClick()}
          className="ml-4 px-4 py-2 bg-green-600 text-white rounded-md flex items-center"
        >
          <Plus size={16} className="mr-1" /> Ajouter Groupe Menu
        </button>
      </div>
    </div>
  );
}