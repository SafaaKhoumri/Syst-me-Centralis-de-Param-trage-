import React, { useState } from "react";

const ChatInput = ({ onSend, disabled }) => {
  const [input, setInput] = useState("");

    const handleSubmit = (e) => {
      e.preventDefault();
      if (input.trim()) {
        onSend(input);
        setInput("");
      }
    };

  return (
    <form onSubmit={handleSubmit} className="modern-chatinput-bar" autoComplete="off">
      <input
        type="text"
        value={input}
        placeholder="Écrivez votre message…"
        onChange={(e) => setInput(e.target.value)}
        disabled={disabled}
        className="modern-chatinput-input"
        autoFocus
      />
      <button
        type="submit"
        disabled={disabled || !input.trim()}
        className="modern-chatinput-send"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M4 20L20 12L4 4V10L16 12L4 14V20Z" fill="currentColor"/>
        </svg>
      </button>
      <style>{`
        .modern-chatinput-bar {
          display: flex;
          align-items: center;
          background: #f6f8fb;
          border-radius: 18px;
          box-shadow: 0 2px 8px #e6eefa;
          padding: 8px 14px;
          border: 1.5px solid #e3e6ef;
          gap: 12px;
          margin: 0;
        }
        .modern-chatinput-input {
          flex: 1;
          border: none;
          outline: none;
          background: #fff;
          border-radius: 14px;
          padding: 14px 18px;
          font-size: 1.13rem;
          color: #1a2b4c;
          transition: box-shadow 0.18s, background 0.18s;
          box-shadow: 0 1px 3px #f2f4fa;
        }
        .modern-chatinput-input:focus {
          box-shadow: 0 0 0 2px #c9dbfd;
          background: #f5faff;
        }
        .modern-chatinput-send {
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(90deg, #246bfd 0%, #4e8dff 100%);
          color: #fff;
          border: none;
          border-radius: 50%;
          width: 44px;
          height: 44px;
          font-size: 1.13rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 2px 8px #d4deff;
          transition: background 0.14s, box-shadow 0.14s;
        }
        .modern-chatinput-send:disabled {
          background: #e6e8ec;
          color: #b5b8c0;
          cursor: not-allowed;
          box-shadow: none;
        }
        .modern-chatinput-send svg {
          width: 22px;
          height: 22px;
          display: block;
        }
      `}</style>
    </form>
  );
};

export default ChatInput;