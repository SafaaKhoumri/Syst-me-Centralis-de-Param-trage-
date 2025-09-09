import React, { useState } from "react";

// Fonction utilitaire pour trier par menuOrder
const sortByMenuOrder = (items) => {
  if (!Array.isArray(items)) return items;
  
  return [...items].sort((a, b) => {
    const orderA = a.menuOrder || 0;
    const orderB = b.menuOrder || 0;
    return orderA - orderB;
  });
};

function MenuTree({ node, level = 0 }) {
  const [expanded, setExpanded] = useState({});

  // Si c'est un GroupMenu
  if (node.type === "GroupMenu") {
    return (
      <div style={{ marginLeft: level * 24 }}>
        <span
          style={{ cursor: "pointer", fontWeight: "bold" }}
          onClick={() => setExpanded(e => ({ ...e, [node.titre]: !e[node.titre] }))}
        >
          {expanded[node.titre] ? "📂" : "📁"} {node.titre} 
          <span style={{ color: "#888" }}> (GroupMenu, ordre: {node.menuOrder})</span>
        </span>
        {expanded[node.titre] && (
          <div style={{ marginLeft: 18 }}>
            {Array.isArray(node.sous_menus) && node.sous_menus.length === 0 && (
              <div style={{ color: "#888" }}>Aucun sous-menu</div>
            )}
            {Array.isArray(node.sous_menus) && sortByMenuOrder(node.sous_menus).map((child, idx) =>
              <MenuTree key={child.id || idx} node={child} level={level + 1} />
            )}
          </div>
        )}
      </div>
    );
  }

  // Si c'est un Menu
  if (node.type === "Menu") {
    return (
      <div style={{ marginLeft: level * 24 }}>
        <span>🔗 <b>{node.titre}</b> <span style={{ color: "#888" }}>(Menu, ordre: {node.menuOrder})</span></span>
        <div style={{ fontSize: "0.95em", color: "#666", marginLeft: 16 }}>
          URL: <code>{node.url}</code>
        </div>
        <div style={{ fontSize: "0.95em", color: "#666", marginLeft: 16 }}>
          GroupMenu: <b>{node.groupMenu}</b>
        </div>
      </div>
    );
  }

  // Fallback (si structure inconnue)
  return (
    <div style={{ marginLeft: level * 24, color: "#f00" }}>
      [Type inconnu ou non supporté]
    </div>
  );
}

export default function PortalTreeView({ portal }) {
  if (!portal) return <div>Aucun portail à afficher</div>;
  
  return (
    <div style={{ fontFamily: "monospace", fontSize: "1rem" }}>
      <div>
        <p>{portal.content0}</p>
        <span style={{ fontWeight: "bold", fontSize: "1.15em" }}>🌐 Portail : {portal.content.nom}</span>
        <span style={{ color: "#888", marginLeft: 8 }}>(id: {portal.content.id ?? "null"})</span>
      </div>
      <div style={{ marginLeft: 16 }}>
        <div>
          <b>Role(s):</b>{" "}
          {portal.content.role ? (
            Array.isArray(portal.content.role) ? portal.content.role.map(r=>r.nom+" , "): portal.content.role.nom
          ) : (
            <span style={{ color: "#888" }}>Aucun</span>
          )}
        </div>
        <div style={{ marginTop: 8, fontWeight: "bold" }}>GroupMenus :</div>
        {Array.isArray(portal.content.groupMenu) && portal.content.groupMenu.length > 0 ? (
          sortByMenuOrder(portal.content.groupMenu).map((gm, idx) => (
            <MenuTree key={gm.id || idx} node={gm} level={1} />
          ))
        ) : (
          <div style={{ color: "#888", marginLeft: 12 }}>Aucun GroupMenu</div>
        )}
      </div>
    </div>
  );
}