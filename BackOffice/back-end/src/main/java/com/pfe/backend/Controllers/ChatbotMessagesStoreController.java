package com.pfe.backend.Controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.pfe.backend.Entities.Chatbot_messages_store;
import com.pfe.backend.Service.ChatbotMessagesStoreService;
import com.pfe.backend.auth.AuthenticationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static org.springframework.http.ResponseEntity.ok;

@RestController
@RequestMapping("/chatbot/")
@RequiredArgsConstructor
public class ChatbotMessagesStoreController { ;
    private final AuthenticationService service;
    @Autowired
    ChatbotMessagesStoreService chatbotMessagesStoreService;
    @PostMapping("/addMessage")
    public ResponseEntity<?> addMessage(@RequestBody Map<String,Object> message,@RequestBody String sessionId) {
        chatbotMessagesStoreService.saveMessage(message,sessionId);
        return ResponseEntity.ok("Message added successfully");
    }
    @GetMapping("/getMessage/{sessionId}")
    public List<Chatbot_messages_store> getMessage(@PathVariable String sessionId) {
        List<Chatbot_messages_store> message = chatbotMessagesStoreService.getbySessionId(sessionId)
                .stream()
                .sorted(Comparator.comparing(Chatbot_messages_store::getId))
                .collect(Collectors.toList());
            if (!message.isEmpty()) {
            return message;
        } else {
            return null;
        }
    }
    @GetMapping("/getMessagesGroupedBySessionId/{userId}")
    public Map<String, List<Chatbot_messages_store>> getMessagesGroupedBySessionId(@PathVariable Long userId) {

        return chatbotMessagesStoreService.getAllMessages().stream()
                .filter(p -> {
                    Map<String, Object> data = (Map<String, Object>) p.getMessage().get("data");
                    Map<String, Object> userData = (Map<String, Object>) data.get("additional_kwargs");
                    Long UserId = Long.parseLong(userData.get("user_id").toString());
                    return UserId.equals(userId);
                })
                .collect(Collectors.groupingBy(
                        Chatbot_messages_store::getSessionId,
                        Collectors.collectingAndThen(
                                Collectors.toList(),
                                list -> list.stream()
                                        .sorted(Comparator.comparing(Chatbot_messages_store::getId))
                                        .collect(Collectors.toList())
                        )
                ));
    }
}
