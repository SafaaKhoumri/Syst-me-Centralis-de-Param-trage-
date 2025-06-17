import React from "react";
import PortalTreeView from "./PortalTreeView";

  const BotIcon = () => (
    <div className="msg-avatar assistant">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="8" width="18" height="10" rx="5" fill="#4e8dff" />
        <circle cx="8" cy="13" r="1.7" fill="#fff" />
        <circle cx="16" cy="13" r="1.7" fill="#fff" />
        <rect x="10" y="3" width="4" height="4" rx="2" fill="#4e8dff" />
      </svg>
    </div>
  );

const Message = ({ role,content0 , content }) => {
  const isUser = role === "user";
  return (
    <div
      className={`chat-message-row flex w-full my-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && <BotIcon />}
      <div
        className={`chat-bubble px-4 py-2 rounded-lg max-w-[75%] break-words shadow-md ${
          isUser
            ? "bg-blue-500 text-white rounded-br-none ml-2"
            : "bg-gray-200 text-gray-800 rounded-bl-none mr-2"
        }`}
      >
        {typeof content === "object" && content?.groupMenu ? (
          <PortalTreeView portal={{content , content0}} />
        ) : (
          <span>{String(content)}</span>
        )}
      </div>
      
      <style>{`
        .chat-avatar-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.6em;
          border-radius: 50%;
          background: #e2e8f0;
          margin-top: 2px;
          box-shadow: 0 2px 8px #0001;
        }
        .chat-avatar-icon.bot {
          background: #dbeafe;
          color: #2563eb;
          margin-right: 8px;
        }
        .chat-avatar-icon.user {
          background: #fee2e2;
          color: #be185d;
          margin-left: 8px;
        }
        .chat-message-row {
          align-items: flex-end;
        }
      `}</style>
    </div>
  );
};

export default Message;