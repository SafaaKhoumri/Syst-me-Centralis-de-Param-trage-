package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.Modification;
import com.pfe.backend.Service.ModificationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/modifications")
public class ModificationController {
    @Autowired
    ModificationService modificationService;

    @JsonView(menu_portail_view.AllModification.class)
    @GetMapping("/getAll")
    public List<Modification> getAll(){
        return modificationService.getAllModification();
    }
}
