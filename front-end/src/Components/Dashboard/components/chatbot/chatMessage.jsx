import React from "react";
import Message from "./message";

const ChatMessages = ({ messages }) => (
  <div>
    {messages?.map((msg, i) => (
      <Message
        key={i}
        role={msg.role}
        content0={msg.content0}
        content={msg.content}
      />
    ))}
  </div>
);

export default ChatMessages;