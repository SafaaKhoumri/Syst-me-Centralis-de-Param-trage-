package com.pfe.backend.Controllers;

import com.pfe.backend.Entities.Chatbot_messages_store;
import com.pfe.backend.Service.ChatbotMessagesStoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static org.springframework.http.ResponseEntity.ok;

@RestController
@RequestMapping("/chatbot/")
public class ChatbotMessagesStoreController {
    @Autowired
    ChatbotMessagesStoreService chatbotMessagesStoreService;
    @PostMapping("/addMessage")
    public ResponseEntity<?> addMessage(@RequestBody Map<String,Object> message,@RequestBody String sessionId) {
        chatbotMessagesStoreService.saveMessage(message,sessionId);
        return ResponseEntity.ok("Message added successfully");
    }
    @GetMapping("/getMessage/{sessionId}")
    public List<Chatbot_messages_store> getMessage(@PathVariable String sessionId) {
        List<Chatbot_messages_store> message = chatbotMessagesStoreService.getbySessionId(sessionId);
        if (!message.isEmpty()) {
            return message;
        } else {
            return null;
        }
    }
    @GetMapping("/getMessagesGroupedBySessionId/")
    public Map<String, List<Chatbot_messages_store>> getMessagesGroupedBySessionId() {
        System.out.println(chatbotMessagesStoreService.getAllMessages().stream().collect(Collectors.groupingBy(Chatbot_messages_store::getSessionId)));
        return chatbotMessagesStoreService.getAllMessages().stream().collect(Collectors.groupingBy(Chatbot_messages_store::getSessionId));
    }
}
