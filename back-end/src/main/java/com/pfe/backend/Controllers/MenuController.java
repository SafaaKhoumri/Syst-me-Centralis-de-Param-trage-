package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.*;
import com.pfe.backend.Repositories.MenuRepository;
import com.pfe.backend.Service.GroupMenuService;
import com.pfe.backend.Service.MenuService;
import com.pfe.backend.Service.ModificationService;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationController;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/menu")
public class MenuController {

    @Autowired
    MenuService menuService;
    @Autowired
    AuthenticationService authenticationService;
    @Autowired
    PortailService portailService;
    @Autowired
    GroupMenuService groupMenuService;
    @Autowired
    ModificationService modificationService;

    @JsonView(menu_portail_view.withoutGroupMenu.class)
    @GetMapping("/getAll")
    public List<Menu> getAll() {
        return menuService.getAllMenu();
    }

    @PostMapping("/add")
    @JsonView(menu_portail_view.withGroupMenu.class)
    public ResponseEntity<?> add(@RequestBody Menu menu) {

        menu.setCreePar(authenticationService.getCurrentUser().get());
        Menu m = menuService.add(menu);
        StringBuilder s = new StringBuilder(new String());

        // tracer l'ajout de ce menu dans la table Modification
        Modification modification = new Modification();
        modification.setMenus(menu);
        LocalDateTime currentDateTime = LocalDateTime.now();
        modification.setDate_creation(LocalDate.from(currentDateTime));
        modification.setUser(authenticationService.getCurrentUser().get());
        modification.setAction("Create");
        for (Portail portail : menu.getPortails()) {
            Portail p = portailService.getPortail(portail.getId()).get();
            p.getMenus().add(menu);
            modification.getPortails().add(p);
            portailService.savePortail(p);
            s.append(", ").append(p.getNom());
        }
        String desc = (menu.getPortails().size() <= 1 ? "le portail " : "les portails ");
        modification.setDescription("l'ajout du menu " + menu.getTitle() + " dans " + desc + s);
        modificationService.addModification(modification);

        GroupMenu g = groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get();
        g.getSous_menus().add(menu);
        groupMenuService.addGroupMenu(g);

        return ResponseEntity.ok(m);
    }

    @JsonView(menu_portail_view.withoutGroupMenu.class)
    @GetMapping("/getById/{id}")
    public Menu getById(@PathVariable Long id) {
        return menuService.getMenuById(id);
    }

    @PostMapping("/update/{id}")
    public ResponseEntity<Menu> Update(@PathVariable Long id, @RequestBody Menu menu) {
        Menu menu1 = menuService.getMenuById(id);
        menu1.setTitle(menu.getTitle());
        menu1.setUrl(menu.getUrl());
        menu1.setRole(menu.getRole());
        menu1.setGroupeMenu(menu.getGroupeMenu());
        menu1.setPortails(menu.getPortails());
        menu1.setActif(menu.getActif());
        menu1.setCreePar(authenticationService.getCurrentUser().get());
        menu1.setMenuOrder(menu.getMenuOrder());
        menu1.setRole(menu.getRole());
        menuService.add(menu1);
        return ResponseEntity.ok(menu1);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        menuService.deleteMenu(id);
        return ResponseEntity.ok("Menu deleted successfully");
    }

}
