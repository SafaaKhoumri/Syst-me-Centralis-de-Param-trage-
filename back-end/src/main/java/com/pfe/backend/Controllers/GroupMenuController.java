package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.AbstractMenu;
import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repositories.UtilisateurRepo;
import com.pfe.backend.Service.GroupMenuService;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.Service.UtilisateurService;
import com.pfe.backend.auth.AuthenticationService;
//import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/groupmenu")
public class GroupMenuController {
    @Autowired
    GroupMenuService groupMenuService;

    @Autowired
    PortailService portailService;
    @Autowired
    AuthenticationService authenticationService;

    @PostMapping("/add")
    public ResponseEntity<?> add(@RequestBody GroupMenu groupMenu, @RequestParam(required = false) Long id_portail) {
        groupMenu.setCree_par(authenticationService.getCurrentUser().get());

        try {
            // check if the object in the request body have parent
            if (groupMenu.getParent() != null) {
                GroupMenu parent = groupMenuService.getGroupMenuById(groupMenu.getParent().getId()).get(); // in this
                List<AbstractMenu> sous_menu = parent.getSous_menus(); // get the sous menu of the parent
                if (sous_menu == null) { // check if he has sous menu
                    sous_menu = new ArrayList<>();
                }
                sous_menu.add(groupMenu);
                parent.setSous_menus(sous_menu);// add the request body object to the parent sub menu
                return ResponseEntity.ok(groupMenuService.addGroupMenu(parent));// save our update
            } else {
                Portail portail = portailService.getPortail(id_portail).get();
                portail.getGroupMenu().add(groupMenu);
                GroupMenu saved = groupMenuService.addGroupMenu(groupMenu);
                return ResponseEntity.ok(
                        saved);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @JsonView(menu_portail_view.MenuWithoutGroupMenu.class)
    @GetMapping("/getById/{id}")
    public GroupMenu getById(@PathVariable Long id) {
        return groupMenuService.getGroupMenuById(id).get();
    }

    @JsonView(menu_portail_view.getAllGroupMenu_to_frontend.class)
    @GetMapping("getall")
    public List<GroupMenu> getAllGroupMenu() {
        return groupMenuService.getAllGroupMenu();
    }

    @JsonView(menu_portail_view.getAllGroupMenu_to_frontend.class)
    @GetMapping("/getAll")
    public Map<Object, List<Map<Object, Object>>> getAll() {
        Map<Object, List<Map<Object, Object>>> data = new HashMap<>();

        List<Map<Object, Object>> Listportail = new ArrayList<>();
        for (Portail p : portailService.getAllPortail()) {
            if (p.getGroupMenu().isEmpty()) {
                data.put(p.getId(), null);
                continue;
            }
            ;
            for (GroupMenu g : p.getGroupMenu()) {
                Map<Object, Object> groupMenuMap = new HashMap<>();
                groupMenuMap.put("id", g.getId());
                groupMenuMap.put("title", g.getTitle());
                groupMenuMap.put("createdBy", g.getCree_par().getFullname());
                groupMenuMap.put("active", g.getActif());
                groupMenuMap.put("menu_order", g.getMenu_order());
                groupMenuMap.put("sous_menus", g.getSous_menus());
                Listportail.add(groupMenuMap);

            }
            data.put(p.getId(), Listportail);
        }
        return data;

    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        groupMenuService.deleteGroupMenu(id);
        return ResponseEntity.ok("l'objet est supprime ");
    }
}
