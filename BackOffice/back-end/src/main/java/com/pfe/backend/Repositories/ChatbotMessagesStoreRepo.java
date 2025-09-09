package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.Chatbot_messages_store;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatbotMessagesStoreRepo extends JpaRepository<Chatbot_messages_store, Integer> {

    public List<Chatbot_messages_store> findBySessionId(String sessionId);
    public List<Chatbot_messages_store> findByUserId(int userId);
}
