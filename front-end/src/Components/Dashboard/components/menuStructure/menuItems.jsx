import MenuItemRow from './menuItemRow';

export default function MenuItems({
  items,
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
  const sortedItems = [...items].sort((a, b) => (a.menuOrder || 999) - (b.menuOrder || 999));

  return sortedItems.map(item =>
    (item.isActive || item.actif) && (
      <div key={item.id ? item.id : item.titre} className="w-full relative">
        <MenuItemRow
          item={item}
          level={level}
          parent={parent}
          expandedItems={expandedItems}
          toggleExpand={toggleExpand}
          moveItemUp={moveItemUp}
          moveItemDown={moveItemDown}
          handleEditItem={handleEditItem}
          setItemfordelete={setItemfordelete}
          setShowDeleteConfirmation={setShowDeleteConfirmation}
          handleAddClick={handleAddClick}
          itemRefs={itemRefs}
          dropTarget={dropTarget}
          draggedItem={draggedItem}
          setDraggedItem={setDraggedItem}
          setDropTarget={setDropTarget}
          moveItemToGroup={moveItemToGroup}
          lastModifiedItemId={lastModifiedItemId}
          scrollToItem={scrollToItem}
          containerRef={containerRef}
          saveScrollPosition={saveScrollPosition}
        />
        {item.sous_menus && expandedItems[item.id] && (
          <div className="w-full">
            <MenuItems
              items={item.sous_menus}
              level={level + 1}
              parent={item}
              expandedItems={expandedItems}
              toggleExpand={toggleExpand}
              moveItemUp={moveItemUp}
              moveItemDown={moveItemDown}
              handleEditItem={handleEditItem}
              setItemfordelete={setItemfordelete}
              setShowDeleteConfirmation={setShowDeleteConfirmation}
              handleAddClick={handleAddClick}
              itemRefs={itemRefs}
              dropTarget={dropTarget}
              draggedItem={draggedItem}
              setDraggedItem={setDraggedItem}
              setDropTarget={setDropTarget}
              moveItemToGroup={moveItemToGroup}
              lastModifiedItemId={lastModifiedItemId}
              scrollToItem={scrollToItem}
              containerRef={containerRef}
              saveScrollPosition={saveScrollPosition}
            />
          </div>
        )}
      </div>
    )
  );
}