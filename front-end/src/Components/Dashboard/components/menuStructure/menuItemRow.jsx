import {
  ChevronDown, ChevronRight, Pencil, Trash, Plus, Link, MoveVertical, ArrowUp, ArrowDown, FolderOpen
} from 'lucide-react';

export default function MenuItemRow({
  item,
  level,
  parent,
  expandedItems,
  toggleExpand,
  moveItemUp,
  moveItemDown,
  handleEditItem,
  setItemfordelete,
  setShowDeleteConfirmation,
  handleAddClick,
  itemRefs,
  dropTarget,
  draggedItem,
  setDraggedItem,
  setDropTarget,
  moveItemToGroup,
  lastModifiedItemId,
  scrollToItem,
  containerRef,
  saveScrollPosition
}) {
  return (
    <div
      ref={el => {
                    if (itemRefs && itemRefs.current) {
                    itemRefs.current[item.id] = el;
                  }
          }}
      className={`w-full flex items-center py-3 px-2 border-b border-gray-100 ${level === 0 ? 'bg-gray-50' : ''} ${
        dropTarget && dropTarget.id === item.id ? 'bg-blue-100 border border-blue-400' : ''
      }`}
      style={{ paddingLeft: `${(level * 20) + 8}px` }}
    >
      {/* Drag dedicated zone */}
      <div
        draggable
        onDragStart={e => {
          e.stopPropagation();
          e.dataTransfer.setData('text/plain', item.id);
          saveScrollPosition();
          setDraggedItem(item);
          setDropTarget(null);
        }}
        onDragOver={e => {
          if (item.sous_menus) {
            e.preventDefault();
            setDropTarget(item);
          }
          const container = containerRef?.current;
          const { clientY } = e;
          const { top, bottom } = container?.getBoundingClientRect();
          const scrollZone = 40;
          if (clientY - top < scrollZone) {
            container.scrollTop -= 10;
          } else if (bottom - clientY < scrollZone) {
            container.scrollTop += 10;
          }
        }}
        onDragLeave={() => setDropTarget(null)}
        onDrop={e => {
          e.preventDefault();
          if (draggedItem && item.sous_menus) {
            moveItemToGroup(draggedItem, item);
            console.log('Item moved to group:', item.id);
          }
          setDropTarget(null);
        }}
        className="cursor-move mr-2 flex items-center select-none"
        title="Déplacer"
        tabIndex={-1}
        style={{ minWidth: 32, minHeight: 32, justifyContent: 'center' }}
      >
        <MoveVertical size={18} />
      </div>
      {item.sous_menus ? (
        <button
          onClick={e => { e.stopPropagation(); toggleExpand(item.id ? item.id : item.titre); }}
          className="mr-2 text-gray-500"
          tabIndex={-1}
        >
          {expandedItems?.[item.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>
      ) : (
        <Link size={18} className="mr-2 text-gray-500" />
      )}
      <div className="flex-grow">
        <div className="font-medium text-gray-800">
          {item.titre || item.title || 'Sans titre'}
          <span className="ml-2 text-xs text-gray-500">(Ordre: {item.menuOrder || 'Non défini'})</span>
        </div>
        {item.url && <div className="text-xs text-gray-500">URL: {item.url}</div>}
        {item.createdBy && (
          <div className="text-xs text-gray-500">
            Créé par: {typeof item.createdBy === 'object'
              ? (item.createdBy.full_name || item.createdBy.nom || JSON.stringify(item.createdBy))
              : item.createdBy}
            
          </div>
        )}
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={e => { e.stopPropagation(); moveItemUp(item, parent); }}
          className="p-1 text-blue-500 hover:bg-blue-100 rounded"
          title="Déplacer vers le haut"
          tabIndex={-1}
        >
          <ArrowUp size={16} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); moveItemDown(item, parent); }}
          className="p-1 text-blue-500 hover:bg-blue-100 rounded"
          title="Déplacer vers le bas"
          tabIndex={-1}
        >
          <ArrowDown size={16} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); handleEditItem(item, item.url ? 'menu' : 'group'); }}
          className="p-1 text-blue-500 hover:bg-blue-100 rounded"
          tabIndex={-1}
        >
          <Pencil size={16} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); setItemfordelete({id:item.id,title:item.title,type:item.url?"menu":"groupe de menu"}); setShowDeleteConfirmation(true); }}
          className="p-1 text-red-500 hover:bg-red-100 rounded"
          tabIndex={-1}
        >
          <Trash size={16} />
        </button>
        {item.sous_menus && (
          <button
            onClick={e => { e.stopPropagation(); handleAddClick(item); }}
            className="p-1 text-green-600 hover:bg-green-100 rounded"
            title="Ajouter un élément"
            tabIndex={-1}
          >
            <Plus size={16} />
          </button>
        )}
      </div>
    </div>
  );
}