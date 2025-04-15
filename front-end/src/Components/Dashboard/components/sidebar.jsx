import React from "react";
import { NavItem } from "./navItem";


export function Sidebar() {
    return (
      <aside className="bg-gray-800 text-white w-64 p-6 fixed top-16 bottom-0 left-0 overflow-y-auto">
        <nav>
          <div className="mb-8">
            <h2 className="text-lg font-medium mb-4">Gestion</h2>
            <ul>
              <NavItem href="#dashboard" icon="📈" label="Tableau de bord" active />
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-medium mb-4">Configuration</h2>
            <ul>
              <NavItem href="#journal" icon="🕒" label="Journal d'activité" />
              <NavItem href="#settings" icon="⛓️‍💥" label="deconnection" />
            </ul>
          </div>
        </nav>
      </aside>
    );
  }