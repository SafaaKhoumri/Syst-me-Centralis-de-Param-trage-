package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.backend.Entities.*;
import com.pfe.backend.Repositories.UtilisateurRepo;
import com.pfe.backend.Service.GroupMenuService;
import com.pfe.backend.Service.MenuService;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.Service.UtilisateurService;
import com.pfe.backend.auth.AuthenticationService;
//import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.apache.catalina.mapper.Mapper;
import org.hibernate.cfg.AgroalSettings;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.swing.text.html.parser.Entity;
import java.util.*;
import java.util.stream.Stream;

@RestController
@RequestMapping("/groupmenu")
public class GroupMenuController {
    @Autowired
    GroupMenuService groupMenuService;

    @Autowired
    PortailService portailService;
    @Autowired
    AuthenticationService authenticationService;
    @Autowired
    MenuService menuService;
    @Autowired
    private EntityManager entityManager;

    @PostMapping("/add")
    public ResponseEntity<?> add(@RequestBody GroupMenu groupMenu, @RequestParam(required = false) Long id_portail) {
        groupMenu.setCreePar(authenticationService.getCurrentUser().get());
        System.out.println("ok");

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
                groupMenu.setParent(parent);
                groupMenuService.addGroupMenu(groupMenu);
                groupMenuService.addGroupMenu(parent);
                Portail p = portailService.getPortail(id_portail).get();
                p.getGroupMenu().add(groupMenu);
                portailService.savePortail(p);
                return ResponseEntity.ok("ok");// save our update
            } else {
                Portail portail = portailService.getPortail(id_portail).get();
                portail.getGroupMenu().add(groupMenu);
                GroupMenu saved = groupMenuService.addGroupMenu(groupMenu);
                return ResponseEntity.ok(
                        saved);
            }
        } catch (Exception e) {
            System.out.println(e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @JsonView(menu_portail_view.MenuWithoutGroupMenu.class)
    @GetMapping("/getById/{id}")
    public GroupMenu getById(@PathVariable Long id) {
        return groupMenuService.getGroupMenuById(id).get();
    }

    @PostMapping("/update/{id}")
    public ResponseEntity<?> Update(@PathVariable Long id, @RequestBody Object groupMenu) {
        ObjectMapper mapper = new ObjectMapper();
        Map<String, Object> menuMap = mapper.convertValue(groupMenu, new TypeReference<Map<String, Object>>() {
        });

        // System.out.println("titre d'element a modifier est : "+menuMap.get("title"));
        // System.out.println("id d'element a modifier est : "+id);
        if (!menuMap.containsKey("url")) {
            GroupMenu groupMenu1 = groupMenuService.getGroupMenuById(id).get();
            groupMenu1.setTitle(String.valueOf(menuMap.get("title")));
            groupMenu1.setActif(Boolean.valueOf(String.valueOf(menuMap.get("active"))));
            groupMenuService.addGroupMenu(groupMenu1);
        } else {
            Menu menu1 = menuService.getMenuById(id);
            menu1.setTitle(String.valueOf(menuMap.get("title")));
            menu1.setUrl(String.valueOf(menuMap.get("url")));
            menuService.add(menu1);
        }

        return ResponseEntity.ok("ok");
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
                if (g.getParent() == null) {
                    groupMenuMap.put("id", g.getId());
                    groupMenuMap.put("title", g.getTitle());
                    groupMenuMap.put("createdBy", g.getCreePar().getFullname());
                    groupMenuMap.put("active", g.getActif());
                    groupMenuMap.put("menuOrder", g.getMenuOrder());
                    groupMenuMap.put("sous_menus", g.getSous_menus());
                    Listportail.add(groupMenuMap);
                }

            }
            data.put(p.getId(), Listportail);
        }
        return data;

    }

    @PostMapping("/moveup")
    public ResponseEntity<?> moveup(@RequestBody Object menu) {
        ObjectMapper mapper = new ObjectMapper();
        final int tmp;
        int changeOrder;

        // Convertir l'objet en une map JSON
        Map<String, Object> menuMap = mapper.convertValue(menu, new TypeReference<Map<String, Object>>() {
        });
        if (!menuMap.containsKey("url")) {
            if (menuMap.containsKey("parent")) {

                System.out.println(menuMap.get("parent"));
                List<GroupMenu> groupMenu = groupMenuService
                        .getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                GroupMenu groupMenu1 = groupMenu.stream()
                        .filter(g -> g.getId() == ((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenu1.getMenuOrder();
                try {
                    GroupMenu previous = groupMenu.stream().filter(p -> p.getMenuOrder() == tmp - 1).findFirst().get();
                    changeOrder = groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(previous.getMenuOrder());
                    previous.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    groupMenuService.addGroupMenu(previous);

                } catch (NoSuchElementException e) {
                    try {
                        List<Menu> Groupemenu2 = menuService
                                .findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
                        Menu previousmenu = Groupemenu2.stream().filter(p -> p.getMenuOrder() == tmp - 1).findFirst()
                                .get();
                        changeOrder = groupMenu1.getMenuOrder();
                        groupMenu1.setMenuOrder(previousmenu.getMenuOrder());
                        previousmenu.setMenuOrder(changeOrder);
                        groupMenuService.addGroupMenu(groupMenu1);
                        menuService.add(previousmenu);
                    } catch (Exception e1) {
                        System.out.println(e1.getMessage());
                    }
                } catch (Exception e) {
                    System.out.println(e.getMessage());
                }
            } else if (!menuMap.containsKey("parent")) {
                List<GroupMenu> groupMenu = groupMenuService.getAllGroupMenu().stream()
                        .filter(g -> g.getParent() == null).toList();
                GroupMenu groupMenuTarget = groupMenu.stream()
                        .filter(g -> g.getId() == ((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenuTarget.getMenuOrder();
                try {
                    GroupMenu previousOrder = groupMenu.stream().filter(g -> g.getMenuOrder() == tmp - 1).findFirst()
                            .get();
                    changeOrder = groupMenuTarget.getMenuOrder();
                    groupMenuTarget.setMenuOrder(previousOrder.getMenuOrder());
                    previousOrder.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(previousOrder);
                    groupMenuService.addGroupMenu(groupMenuTarget);
                } catch (Exception e) {
                    System.out.println(e.getMessage());
                }
            }
        } else {
            List<Menu> menuList = menuService.findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
            Menu menu1 = menuService.getMenuById(((Number) menuMap.get("id")).longValue());
            tmp = menu1.getMenuOrder();
            try {
                Menu previousOrder = menuList.stream().filter(p -> p.getMenuOrder() == tmp - 1).findFirst().get();
                changeOrder = menu1.getMenuOrder();
                menu1.setMenuOrder(previousOrder.getMenuOrder());
                previousOrder.setMenuOrder(changeOrder);
                menuService.add(previousOrder);
                menuService.add(menu1);
            } catch (NoSuchElementException e) {
                try {
                    List<GroupMenu> grpmenus = groupMenuService
                            .getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                    GroupMenu previousmenu = grpmenus.stream().filter(p -> p.getMenuOrder() == tmp - 1).findFirst()
                            .get();
                    changeOrder = menu1.getMenuOrder();
                    menu1.setMenuOrder(previousmenu.getMenuOrder());
                    previousmenu.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(previousmenu);
                    menuService.add(menu1);
                } catch (Exception e1) {
                    System.out.println(e1);
                }

            }
        }
        return ResponseEntity.ok("ok");
    }

    @PostMapping("/movedown")
    public ResponseEntity<?> movedown(@RequestBody Object menu) {
        ObjectMapper mapper = new ObjectMapper();
        final int tmp;
        int changeOrder;

        // Convertir l'objet en une map JSON
        Map<String, Object> menuMap = mapper.convertValue(menu, new TypeReference<Map<String, Object>>() {
        });
        if (!menuMap.containsKey("url")) {
            if (menuMap.containsKey("parent")) {

                List<GroupMenu> groupMenu = groupMenuService
                        .getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                GroupMenu groupMenu1 = groupMenu.stream()
                        .filter(g -> g.getId() == ((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenu1.getMenuOrder();
                try {
                    GroupMenu next = groupMenu.stream().filter(p -> p.getMenuOrder() == tmp + 1).findFirst().get();
                    changeOrder = groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(next.getMenuOrder());
                    next.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    groupMenuService.addGroupMenu(next);

                } catch (NoSuchElementException e) {
                    try {
                        List<Menu> Groupemenu2 = menuService
                                .findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
                        Menu nextmenu = Groupemenu2.stream().filter(p -> p.getMenuOrder() == tmp + 1).findFirst().get();
                        changeOrder = groupMenu1.getMenuOrder();
                        groupMenu1.setMenuOrder(nextmenu.getMenuOrder());
                        nextmenu.setMenuOrder(changeOrder);
                        groupMenuService.addGroupMenu(groupMenu1);
                        menuService.add(nextmenu);
                    } catch (Exception e1) {
                        System.out.println(e1.getMessage());
                    }
                } catch (Exception e) {
                    System.out.println(e.getMessage());
                }
            } else if (!menuMap.containsKey("parent")) {
                List<GroupMenu> groupMenu = groupMenuService.getAllGroupMenu().stream()
                        .filter(g -> g.getParent() == null).toList();
                GroupMenu groupMenuTarget = groupMenu.stream()
                        .filter(g -> g.getId() == ((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenuTarget.getMenuOrder();
                try {
                    GroupMenu next = groupMenu.stream().filter(g -> g.getMenuOrder() == tmp + 1).findFirst().get();
                    changeOrder = groupMenuTarget.getMenuOrder();
                    groupMenuTarget.setMenuOrder(next.getMenuOrder());
                    next.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(next);
                    groupMenuService.addGroupMenu(groupMenuTarget);
                } catch (Exception e) {
                    System.out.println(e.getMessage());
                }
            }
        } else {
            List<Menu> menuList = menuService.findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
            Menu menu1 = menuService.getMenuById(((Number) menuMap.get("id")).longValue());
            tmp = menu1.getMenuOrder();
            try {
                Menu nextOrder = menuList.stream().filter(p -> p.getMenuOrder() == tmp + 1).findFirst().get();
                changeOrder = menu1.getMenuOrder();
                menu1.setMenuOrder(nextOrder.getMenuOrder());
                nextOrder.setMenuOrder(changeOrder);
                menuService.add(nextOrder);
                menuService.add(menu1);
            } catch (NoSuchElementException e) {
                try {
                    List<GroupMenu> grpmenus = groupMenuService
                            .getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                    GroupMenu nextGroupmenu = grpmenus.stream().filter(p -> p.getMenuOrder() == tmp + 1).findFirst()
                            .get();
                    changeOrder = menu1.getMenuOrder();
                    menu1.setMenuOrder(nextGroupmenu.getMenuOrder());
                    nextGroupmenu.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(nextGroupmenu);
                    menuService.add(menu1);
                } catch (Exception e1) {
                    System.out.println(e1);
                }

            }
        }
        return ResponseEntity.ok("ok");
    }

    @PostMapping("/moveToParent")
    public ResponseEntity<?> moveToParent(@RequestBody Object menu) {
        Map<String, Integer> map = Map.copyOf((Map<String, Integer>) menu);
        AbstractMenu groupMenu;
        GroupMenu parent = groupMenuService.getGroupMenuById(map.get("newParentId").longValue()).get();

        try {
            groupMenu = groupMenuService.getGroupMenuById(map.get("itemId").longValue()).get();

        } catch (NoSuchElementException e) {
            try {
                groupMenu = menuService.getMenuById(map.get("itemId").longValue());
            } catch (Exception e1) {
                System.out.println(e1.getMessage());
                return ResponseEntity.badRequest().body("l'element n'existe pas");
            }

        }
        if (groupMenu instanceof GroupMenu) {
            GroupMenu groupMenu1 = (GroupMenu) groupMenu;
            if (groupMenu1.getParent() != null) {
                GroupMenu parent1 = groupMenuService.getGroupMenuById(groupMenu1.getParent().getId()).get();
                System.out.println("range : " + parent1.getSous_menus().indexOf(groupMenu1) + "whole range : "
                        + parent1.getSous_menus().size());
                if (!parent1.getSous_menus().isEmpty()) {
                    for (int i = parent1.getSous_menus().indexOf(groupMenu1); i < parent1.getSous_menus().size(); i++) {
                        parent1.getSous_menus().get(i).setMenuOrder(parent1.getSous_menus().get(i).getMenuOrder() - 1);
                    }
                    parent1.getSous_menus().remove(groupMenu1);
                    groupMenuService.addGroupMenu(parent1);
                }

            }
            groupMenu1.setParent(groupMenuService.getGroupMenuById(map.get("newParentId").longValue()).get());
            groupMenu1.setMenuOrder(parent.getSous_menus().size() + 1);
            groupMenuService.addGroupMenu(groupMenu1);
            parent.getSous_menus().add(groupMenu1);
            groupMenuService.addGroupMenu(parent);
        } else {
            Menu menu1 = (Menu) groupMenu;
            GroupMenu parent1 = groupMenuService.getGroupMenuById(menu1.getGroupeMenu().getId()).get();

            if (!parent1.getSous_menus().isEmpty()) {
                for (int i = parent1.getSous_menus().indexOf(menu1); i < parent1.getSous_menus().size(); i++) {
                    parent1.getSous_menus().get(i).setMenuOrder(parent1.getSous_menus().get(i).getMenuOrder() - 1);
                }
                parent1.getSous_menus().remove(menu1);
                groupMenuService.addGroupMenu(parent1);
            }
            menu1.setGroupeMenu(groupMenuService.getGroupMenuById(map.get("newParentId").longValue()).get());
            menu1.setMenuOrder(parent.getSous_menus().size() + 1);
            menuService.add(menu1);
            parent.getSous_menus().add(menu1);
            groupMenuService.addGroupMenu(parent);
        }
        return ResponseEntity.ok("ok");
    }

    @Transactional
    protected void recursiveDelete(Long id) {
        AbstractMenu menu;
        try {
            menu = groupMenuService.getGroupMenuById(id).orElseThrow();
        } catch (NoSuchElementException e) {
            menu = menuService.getMenuById(id);
        }
        if (menu instanceof GroupMenu) {
            GroupMenu groupMenu = (GroupMenu) menu;
            if (groupMenu.getParent() == null) {
                List<GroupMenu> groupMenus = groupMenuService.getAllGroupMenu()
                        .stream().filter(p -> p.getParent() == null).toList();

                for (int i = groupMenus.indexOf(groupMenu); i < groupMenus.size(); i++) {
                    GroupMenu g = groupMenus.get(i);
                    g.setMenuOrder(g.getMenuOrder() - 1);
                    groupMenuService.addGroupMenu(g);
                }
            } else {
                List<GroupMenu> groupMenus = groupMenuService.getGroupMenuByParentId(groupMenu.getParent().getId());
                for (int i = groupMenus.indexOf(groupMenu); i < groupMenus.size(); i++) {
                    GroupMenu g = groupMenus.get(i);
                    g.setMenuOrder(g.getMenuOrder() - 1);
                    groupMenuService.addGroupMenu(g);
                }
            }

            if (!groupMenu.getSous_menus().isEmpty()) {
                for (AbstractMenu p : groupMenu.getSous_menus()) {
                    if (p instanceof GroupMenu) {
                        recursiveDelete(p.getId());

                    } else {
                        entityManager.createNativeQuery(
                                "DELETE FROM menu_portails WHERE menu_id = ?1")
                                .setParameter(1, p.getId())
                                .executeUpdate();
                        entityManager.createNativeQuery(
                                "DELETE FROM portail_menus WHERE menus_id = ?1")
                                .setParameter(1, p.getId())
                                .executeUpdate();
                        entityManager.createNativeQuery(
                                "DELETE FROM menu WHERE id = ?1")
                                .setParameter(1, p.getId())
                                .executeUpdate();
                    }
                }
            }
        }

        // On supprime la relation après la récursion
        entityManager.createNativeQuery(
                "DELETE FROM portail_group_menu WHERE group_menu_id = ?1")
                .setParameter(1, id)
                .executeUpdate();
        entityManager.createNativeQuery(
                "DELETE FROM group_menu WHERE id = ?1")
                .setParameter(1, id)
                .executeUpdate();
    }

    @DeleteMapping("/delete/{id}")
    @Transactional
    public ResponseEntity<?> delete(@PathVariable Long id) {
        // First check if it's a GroupMenu
        System.out.println("id a effacer est : " + id);
        Optional<GroupMenu> groupMenuOptional = groupMenuService.getGroupMenuById(id);

        if (groupMenuOptional.isPresent()) {
            // GroupMenu groupMenuToDelete = groupMenuOptional.get();
            // System.out.println("Found GroupMenu with id: " + id);
            //
            try { // Step 1: Remove this GroupMenu from all Portail entities
                recursiveDelete(id);
                // entityManager.createNativeQuery(
                // "DELETE FROM portail_group_menu p " +
                // "USING group_menu g " +
                // "WHERE p.group_menu_id = g.id " +
                // "AND g.parent_id = ?1"
                // )
                // .setParameter(1, id)
                // .executeUpdate();
                //
                //
                // entityManager.createNativeQuery(
                // "DELETE FROM group_menu WHERE parent_id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                //
                //
                // entityManager.createNativeQuery(
                // "DELETE FROM portail_group_menu WHERE group_menu_id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // // Step 2: Remove this GroupMenu from parent GroupMenu sous_menus
                // entityManager.createNativeQuery(
                // "DELETE FROM groupe_menu_sous_menus WHERE sous_menu_id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // // Step 3: Remove all children from this GroupMenu's sous_menus
                // entityManager.createNativeQuery(
                // "DELETE FROM groupe_menu_sous_menus WHERE groupe_menu_id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // // Step 4: Remove role associations
                // entityManager.createNativeQuery(
                // "DELETE FROM group_menu_role WHERE group_menu_id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                //
                //
                // entityManager.createNativeQuery(
                // "DELETE FROM menu_portails m " +
                // "USING menu me " +
                // "WHERE m.menu_id = me.id " +
                // "AND me.groupe_menu_id = ?1"
                // )
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // entityManager.createNativeQuery(
                // "DELETE FROM portail_menus m " +
                // "USING menu me " +
                // "WHERE m.menus_id = me.id " +
                // "AND me.groupe_menu_id = ?1"
                // )
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // entityManager.createNativeQuery(
                // "DELETE FROM groupe_menu_sous_menus g " +
                // "USING menu me " +
                // "WHERE g.sous_menu_id = me.id " +
                // "AND me.groupe_menu_id = ?1"
                // )
                // .setParameter(1, id)
                // .executeUpdate();
                // // This handles the foreign key constraint from the menu table
                // entityManager.createNativeQuery(
                // "DELETE FROM menu WHERE groupe_menu_id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // // Step 6: Also handle any other GroupMenu entities referencing this as
                // parent
                //
                // entityManager.createNativeQuery(
                // "DELETE FROM groupe_menu_sous_menus g " +
                // "USING group_menu gr " +
                // "WHERE g.groupe_menu_id = gr.id " +
                // "AND gr.parent_id = ?1"
                // )
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // // Step 7: Finally delete the GroupMenu itself
                // entityManager.createNativeQuery(
                // "DELETE FROM group_menu WHERE id = ?1")
                // .setParameter(1, id)
                // .executeUpdate();
                //
                // // Step 3: Remove all children from this GroupMenu's sous_menus
                //
                //
                // // Make sure to clear the persistence context to avoid stale references
                //
                // entityManager.clear();
                // groupMenuService.deleteGroupMenuById(id);

                return ResponseEntity.ok("Le groupe menu a été supprimé avec succès");
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Erreur lors de la suppression: " + e.getMessage());
            }
        } else {
            try {
                Menu menu = menuService.getMenuById(id);
                for (int i = menu.getGroupeMenu().getSous_menus().indexOf(menu); i < menu.getGroupeMenu()
                        .getSous_menus().size(); i++) {
                    menu.getGroupeMenu().getSous_menus().get(i)
                            .setMenuOrder(menu.getGroupeMenu().getSous_menus().get(i).getMenuOrder() - 1);
                    menuService.add((Menu) menu.getGroupeMenu().getSous_menus().get(i));
                }

                entityManager.createNativeQuery(
                        "DELETE FROM menu_portails WHERE menu_id = ?1")
                        .setParameter(1, id)
                        .executeUpdate();
                entityManager.createNativeQuery(
                        "DELETE FROM portail_menus WHERE menus_id  =?1")
                        .setParameter(1, id)
                        .executeUpdate();
                entityManager.createNativeQuery(
                        "DELETE FROM menu WHERE id = ?1")
                        .setParameter(1, id)
                        .executeUpdate();

                // Clear persistence context
                entityManager.clear();

                return ResponseEntity.ok("Le menu a été supprimé avec succès");
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Erreur lors de la suppression: " + e.getMessage());
            }
        }
    }
}
