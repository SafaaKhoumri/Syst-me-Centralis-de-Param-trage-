import React from "react";

export function NavItem({ href, icon, label, active = false }) {
    return (
      <li className="mb-2">
        <a
          href={href}
          className={`flex items-center py-2 px-4 rounded hover:bg-indigo-600 ${
            active ? "bg-indigo-700" : ""
          }`}
        >
          <span className="mr-3">{icon}</span>
          <span>{label}</span>
        </a>
      </li>
    );
  }