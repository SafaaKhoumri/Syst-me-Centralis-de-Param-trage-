import React from "react";
import Message from "./message";
import createAxiosInstance from "../../axiosCustm/axiosConf";

const ChatMessages = ({ messages }) => {
  const axios = createAxiosInstance();

  
  return (
  <div>
    {messages?.map((msg, i) => (
      <Message
        key={i}
        msgKey={i}
        id_message={msg.id}
        role={msg.role}
        content0={msg.content0}
        content={msg.content}
        validated={msg.validated}
      />
    ))}
  </div>
  )
};

export default ChatMessages;