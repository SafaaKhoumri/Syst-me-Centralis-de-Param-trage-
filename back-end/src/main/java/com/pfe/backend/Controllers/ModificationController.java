package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.Modification;
import com.pfe.backend.Service.ModificationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/modifications")
public class ModificationController {
    @Autowired
    ModificationService modificationService;

    @JsonView(menu_portail_view.AllModification.class)
    @GetMapping("/getAll")
    public List<Map<String,Object>> getAll(){
        List<Map<String,Object>> modifications=new ArrayList<>();
        for(Modification modification : modificationService.getAllModification()){
            Map<String,Object> map=new HashMap<>();
            map.put("id",modification.getId());
            map.put("date",modification.getDate_creation().toLocalDate());
            map.put("time",modification.getDate_creation().toLocalTime());
            map.put("user",modification.getUser().getUsername());
            map.put("action",modification.getAction().equals("Update Url")? "Update" : modification.getAction());
            map.put("target",modification.getMenu_name());
            map.put("details",modification.getDescription());
            modifications.add(map);
        }
        return modifications;
    }
}
