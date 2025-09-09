package com.pfe.backend.Service;

import com.pfe.backend.Entities.Chatbot_messages_store;
import com.pfe.backend.Repositories.ChatbotMessagesStoreRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class ChatbotMessagesStoreService {

    @Autowired
    ChatbotMessagesStoreRepo chatbotMessagesStoreRepo;
    public Chatbot_messages_store saveMessage(Map<String,Object> message, String sessionId) {
        Chatbot_messages_store chatbotMessage = new Chatbot_messages_store();
        chatbotMessage.setMessage(message);
        chatbotMessage.setSessionId(sessionId);
        return chatbotMessagesStoreRepo.save(chatbotMessage);
    }
    public Chatbot_messages_store getMessageById(Integer id) {
        return chatbotMessagesStoreRepo.findById(id).orElse(null);
    }
    public List<Chatbot_messages_store> getbySessionId(String SessionId) {
        return chatbotMessagesStoreRepo.findBySessionId(SessionId);
    }
    public List<Chatbot_messages_store> getbyUserid(int userid) {
        return chatbotMessagesStoreRepo.findByUserId(userid);
    }
    public List<Chatbot_messages_store> getAllMessages() {
        return chatbotMessagesStoreRepo.findAll();
    }
    public Chatbot_messages_store save(Chatbot_messages_store chatbotMessage) {
        return chatbotMessagesStoreRepo.save(chatbotMessage);
    }
}
