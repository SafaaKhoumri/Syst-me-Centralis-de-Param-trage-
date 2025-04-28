package com.pfe.backend.Controllers;

import com.pfe.backend.Entities.Menu;
import com.pfe.backend.Repo.MenuRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("menu")
public class MenuController {
    @Autowired
    MenuRepo menuRepo;
    @PostMapping("/add")
    public Menu addMenu(Menu menu) {
        return menuRepo.save(menu);
    }
}
