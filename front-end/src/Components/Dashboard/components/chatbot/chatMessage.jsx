import React from "react";
import Message from "./message";

const ChatMessages = ({ messages, onValidationUpdate }) => {
  return (
    <div>
      {messages?.map((msg, i) => (
        <Message
          key={msg.id ? `msg-${msg.id}` : `temp-${i}`}
          msgKey={i}
          id_message={msg.id}
          role={msg.role}
          content0={msg.content0}
          content={msg.content}
          validated={msg.validated}
          onValidationUpdate={onValidationUpdate}
        />
      ))}
    </div>
  );
};

export default ChatMessages;