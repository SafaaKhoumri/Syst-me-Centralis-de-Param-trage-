package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.*;
import com.pfe.backend.Service.GroupMenuService;
import com.pfe.backend.Service.MenuService;
import com.pfe.backend.Service.ModificationService;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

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
    public ResponseEntity<?> add(@RequestBody Menu menu,Long id_portail){

        menu.setCreePar(authenticationService.getCurrentUser().get());
        if(menu.getTitle().isEmpty() || menu.getUrl().isEmpty()){
            System.out.println("Menu to be added: " + menu);
            return ResponseEntity.badRequest().body("there is no title or url for this menu");

        }

        Menu m=menuService.add(menu);
        StringBuilder s= new StringBuilder(new String());

        //tracer l'ajout de ce menu dans la table Modification
        Modification modification=new Modification();
        modification.getMenus().add(menu);
        LocalDateTime currentDateTime = LocalDateTime.now();
        modification.setDate_creation(currentDateTime);
        modification.setUser(authenticationService.getCurrentUser().get());
        modification.setAction("Create");
        modification.setMenu_name(menu.getTitle());
        modification.setPortail_name(portailService.getPortail(id_portail).getNom());
        for(Portail portail : menu.getPortails()){
            Portail p= portailService.getPortail(portail.getId());
            p.getMenus().add(menu);
            modification.getPortails().add(p);
            portailService.savePortail(p);
            s.append(", ").append(p.getNom());
        }
        String desc=(menu.getPortails().size()<=1 ? "le portail " : "les portails ");
        modification.setDescription("l'ajout du menu "+menu.getTitle()+" dans "+desc+s);
        modificationService.addModification(modification);


        GroupMenu g=groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get();
        g.getSous_menus().add(menu);
        groupMenuService.addGroupMenu(g);

        return ResponseEntity.ok(m);
    }
    @JsonView(menu_portail_view.withoutGroupMenu.class)
    @GetMapping("/getById/{id}")
    public Menu getById(@PathVariable Long id){
        return menuService.getMenuById(id);
    }

//    @DeleteMapping("/delete/{id}")
//    public ResponseEntity<?> delete(@PathVariable Long id){
//        Menu m =menuService.getMenuById(id);
//        m.setActive(false);
//        menuService.add(m);
//
//        return ResponseEntity.ok("Menu deleted successfully");
//    }



}
