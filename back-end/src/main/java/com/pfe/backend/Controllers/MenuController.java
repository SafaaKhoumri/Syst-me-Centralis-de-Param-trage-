package com.pfe.backend.Controllers;

import com.pfe.backend.Entities.Menu;
<<<<<<< HEAD
import com.pfe.backend.Repositories.MenuRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menus")
@CrossOrigin(origins = "http://localhost:5173")
public class MenuController {

    @Autowired
    private MenuRepository menuRepository;

    @GetMapping
    public List<Menu> getAllMenus() {
        return menuRepository.findAll();
    }
}
=======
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
>>>>>>> a1f7a89b279aaed1147b4c1ac120c3bec5541e5e
