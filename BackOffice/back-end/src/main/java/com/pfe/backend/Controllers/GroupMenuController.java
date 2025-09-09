package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.backend.Entities.*;
import com.pfe.backend.Service.*;
//import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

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
    @Autowired
    ModificationService modificationService;

    @PostMapping("/add")
    public ResponseEntity<?> add(@RequestBody GroupMenu groupMenu ,@RequestParam(required = false) Long id_portail) {
        if(groupMenu.getTitle().isEmpty()){
            return ResponseEntity.badRequest().body("there is no title for this group menu");
        }
        groupMenu.setCreePar(authenticationService.getCurrentUser().get());
        System.out.println(id_portail);

        try {
            //check if the object in the request body have parent
            if(groupMenu.getParent()!=null){
                GroupMenu parent = groupMenuService.getGroupMenuById(groupMenu.getParent().getId()).get(); //in this case we will get the line of parent
                List<AbstractMenu> sous_menu = parent.getSous_menus(); //get the sous menu of the parent
                if(sous_menu==null){ //check if he has sous menu
                    sous_menu = new ArrayList<>();
                }
                sous_menu.add(groupMenu);
                parent.setSous_menus(sous_menu);//add the request body object to the parent sub menu
                groupMenu.setParent(parent);
                groupMenuService.addGroupMenu(groupMenu);
                groupMenuService.addGroupMenu(parent);
                Portail p=portailService.getPortail(id_portail);
                p.getGroupMenu().add(groupMenu);
                portailService.savePortail(p);
                return ResponseEntity.ok("ok");//save our update
            }else{
                Portail portail=portailService.getPortail(id_portail);
                GroupMenu saved = groupMenuService.addGroupMenu(groupMenu);
                portail.getGroupMenu().add(saved);
                portailService.savePortail(portail);

            return ResponseEntity.ok(saved);}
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

    private void modification(String old_name,Menu menu,Long id_portail,String action){
        LocalDateTime currentDateTime = LocalDateTime.now();
        if(action.equals("update")) {
            Portail portail = portailService.getPortail(id_portail);
            Modification modification = new Modification();
            modification.setDate_creation(currentDateTime);
            modification.getMenus().add(menu);
            modification.setAction("Update");
            modification.setUser(authenticationService.getCurrentUser().get());
            modification.setPortails(List.of(portail));
            modification.setDescription("modifier le menu de " + old_name + " par " + menu.getTitle());
            modification.setPortails(List.of(portail));
            modification.setMenu_name(menu.getTitle());
            modification.setPortail_name(portail.getNom());
            modificationService.addModification(modification);
        }
        else if(action.equals("delete")){
            Portail portail = portailService.getPortail(id_portail);
            String name = menuService.getMenuById(menu.getId()).getTitle();
            Modification modification = new Modification();
            modification.setDate_creation(currentDateTime);
            modification.getMenus().add(menu);
            modification.setAction("Delete");
            modification.setUser(authenticationService.getCurrentUser().get());
            modification.setPortails(List.of(portail));
            modification.setDescription("supprimer le menu " + name);
            modification.setPortails(List.of(portail));
            modification.setMenu_name(menu.getTitle());
            modification.setPortail_name(portail.getNom());
            modificationService.addModification(modification);
        }else if(action.equals("updateUrl")){
            Portail portail = portailService.getPortail(id_portail);
            Modification modification = new Modification();
            modification.setDate_creation(currentDateTime);
            modification.getMenus().add(menu);
            modification.setAction("Update Url");
            modification.setUser(authenticationService.getCurrentUser().get());
            modification.setPortails(List.of(portail));
            modification.setDescription("modifer le url du " + old_name +" par " + menu.getUrl());
            modification.setMenu_name(menu.getTitle());
            modification.setPortail_name(portail.getNom());
            modificationService.addModification(modification);
        }
    }

    @PostMapping("/update/{id}")
    public ResponseEntity<?> Update(@PathVariable Long id, @RequestBody Object groupMenu,@RequestParam Long id_portail){
        ObjectMapper mapper = new ObjectMapper();
        Map<String, Object> menuMap = mapper.convertValue(groupMenu, new TypeReference<Map<String, Object>>() {});
        if(!menuMap.containsKey("url")){
            GroupMenu groupMenu1=groupMenuService.getGroupMenuById(id).get();
            groupMenu1.setTitle(String.valueOf(menuMap.get("title")));
            groupMenuService.addGroupMenu(groupMenu1);
        }else{
            Menu menu1=menuService.getMenuById(id);
            if(!menu1.getUrl().equals(menuMap.get("url"))){
                String old_url = menu1.getUrl();
                menu1.setUrl(String.valueOf(menuMap.get("url")));
                modification(old_url,menu1,id_portail,"updateUrl");
            }
            if(!menu1.getTitle().equals(menuMap.get("title"))) {
                String old_name = menu1.getTitle();
                menu1.setTitle(String.valueOf(menuMap.get("title")));
                menu1.setUrl(String.valueOf(menuMap.get("url")));
                modification(old_name, menu1, id_portail, "update");
                menuService.add(menu1);
            }

        }

        return ResponseEntity.ok("ok");
    }



    @JsonView(menu_portail_view.getAllGroupMenu_to_frontend.class)
    @GetMapping("getall")
    public List<GroupMenu> getAllGroupMenu(){
        return groupMenuService.getAllGroupMenu();
    }


    @PostMapping("/moveup")
    public ResponseEntity<?> moveup(@RequestBody Object menu,@RequestParam Long id_portail){
        ObjectMapper mapper = new ObjectMapper();
        final int tmp;
        int changeOrder;

        // Convertir l'objet en une map JSON
        Map<String, Object> menuMap = mapper.convertValue(menu, new TypeReference<Map<String, Object>>() {});
        if(!menuMap.containsKey("url") ){
            if(menuMap.containsKey("parent")){

               List<GroupMenu> groupMenu=groupMenuService.getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                GroupMenu groupMenu1=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp=groupMenu1.getMenuOrder();
                try{
                    GroupMenu previous=groupMenu.stream().filter(p->p.getMenuOrder()==tmp-1 && p.getIsActive()).findFirst().get();
                    changeOrder=groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(previous.getMenuOrder());
                    previous.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    groupMenuService.addGroupMenu(previous);

                }catch (NoSuchElementException e){
                    try{
                    List<Menu> Groupemenu2=menuService.findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
                    Menu previousmenu=Groupemenu2.stream().filter(p->p.getMenuOrder()==tmp-1 && p.getIsActive()).findFirst().get();
                    changeOrder=groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(previousmenu.getMenuOrder());
                    previousmenu.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    menuService.add(previousmenu);}
                    catch (Exception e1){
                        System.out.println(e1.getMessage());
                    }
                }catch (Exception e){
                    System.out.println(e.getMessage());
                }
            }else if(!menuMap.containsKey("parent")) {
                List<GroupMenu> groupMenu = portailService.getPortail(id_portail).getGroupMenu().stream().filter(g->g.getParent()==null).toList(); //groupMenuService.getAllGroupMenu().stream().filter(g->g.getParent()==null).toList();
                GroupMenu groupMenuTarget=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenuTarget.getMenuOrder();
                try {
                    GroupMenu previousOrder = groupMenu.stream().filter(g->g.getMenuOrder()==tmp - 1 && g.getIsActive()).findFirst().get();
                    changeOrder = groupMenuTarget.getMenuOrder();
                    groupMenuTarget.setMenuOrder(previousOrder.getMenuOrder());
                    previousOrder.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(previousOrder);
                    groupMenuService.addGroupMenu(groupMenuTarget);
                } catch (Exception e) {
                    System.out.println(e.getMessage());
                }
            }}
        else{
            List<Menu> menuList=menuService.findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
            Menu menu1=menuService.getMenuById(((Number) menuMap.get("id")).longValue());
            tmp=menu1.getMenuOrder();
            try {
                Menu previousOrder = menuList.stream().filter(p->p.getMenuOrder()==tmp - 1 && p.getIsActive()).findFirst().get();
                changeOrder=menu1.getMenuOrder();
                menu1.setMenuOrder(previousOrder.getMenuOrder());
                previousOrder.setMenuOrder(changeOrder);
                menuService.add(previousOrder);
                menuService.add(menu1);
            }catch (NoSuchElementException e){
                try {
                    List<GroupMenu> grpmenus=groupMenuService.getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                    GroupMenu previousmenu=grpmenus.stream().filter(p->p.getMenuOrder()==tmp-1 && p.getIsActive()).findFirst().get();
                    changeOrder=menu1.getMenuOrder();
                    menu1.setMenuOrder(previousmenu.getMenuOrder());
                    previousmenu.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(previousmenu);
                    menuService.add(menu1);
                }catch (Exception e1){
                    System.out.println(e1);
                }

            }
        }
        return ResponseEntity.ok("ok");
    }

    @JsonView(menu_portail_view.getAllGroupMenu_to_frontend.class)
    @GetMapping("/getAll")
    public Map<Object , List<Map<Object,Object>>> getAll() {
        Map<Object , List<Map<Object,Object>>> data=new HashMap<>();

        List<Map<Object,Object>> Listportail;
        for(Portail p:portailService.getAllPortail()){
            Listportail=new ArrayList<>();
            if(p.getGroupMenu().isEmpty()){
                data.put(p.getId(),null);
                continue;
            };
            for(GroupMenu g:p.getGroupMenu().stream().filter(g->g.getIsActive()).toList()){

                Map<Object,Object> groupMenuMap=new HashMap<>();
                if(g.getParent()==null){
                    groupMenuMap.put("id",g.getId());
                    groupMenuMap.put("title",g.getTitle());
                    groupMenuMap.put("createdBy",g.getCreePar().getFullname());
                    groupMenuMap.put("menuOrder",g.getMenuOrder());
                    groupMenuMap.put("sous_menus",g.getSous_menus());
                    groupMenuMap.put("isActive",g.getIsActive());
                    Listportail.add(groupMenuMap);}


            }
            data.put(p.getId(),Listportail);
        }
        return data;

    }



    @PostMapping("/movedown")
    public ResponseEntity<?> movedown(@RequestBody Object menu,@RequestParam Long id_portail){
        ObjectMapper mapper = new ObjectMapper();
        final int tmp;
        int changeOrder;

        // Convertir l'objet en une map JSON
        Map<String, Object> menuMap = mapper.convertValue(menu, new TypeReference<Map<String, Object>>() {});
        if(!menuMap.containsKey("url") ){
            if(menuMap.containsKey("parent")){

                List<GroupMenu> groupMenu=groupMenuService.getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                GroupMenu groupMenu1=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp=groupMenu1.getMenuOrder();
                try{
                    GroupMenu next=groupMenu.stream().filter(p->p.getMenuOrder()==tmp+1 && p.getIsActive()).findFirst().get();
                    changeOrder=groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(next.getMenuOrder());
                    next.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    groupMenuService.addGroupMenu(next);

                }catch (NoSuchElementException e){
                    try{
                        List<Menu> Groupemenu2=menuService.findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
                        Menu nextmenu=Groupemenu2.stream().filter(p->p.getMenuOrder()==tmp+1 && p.getIsActive()).findFirst().get();
                        changeOrder=groupMenu1.getMenuOrder();
                        groupMenu1.setMenuOrder(nextmenu.getMenuOrder());
                        nextmenu.setMenuOrder(changeOrder);
                        groupMenuService.addGroupMenu(groupMenu1);
                        menuService.add(nextmenu);}
                    catch (Exception e1){
                        System.out.println(e1.getMessage());
                    }
                }catch (Exception e){
                    System.out.println(e.getMessage());
                }
            }
            else if(!menuMap.containsKey("parent")) {
                List<GroupMenu> groupMenu = portailService.getPortail(id_portail).getGroupMenu().stream().filter(g->g.getParent()==null).toList();
                GroupMenu groupMenuTarget=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenuTarget.getMenuOrder();
                try {
                    GroupMenu next = groupMenu.stream().filter(g->g.getMenuOrder()==tmp + 1 && g.getIsActive()).findFirst().get();
                    changeOrder = groupMenuTarget.getMenuOrder();
                    groupMenuTarget.setMenuOrder(next.getMenuOrder());
                    next.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(next);
                    groupMenuService.addGroupMenu(groupMenuTarget);
                } catch (Exception e) {
                    System.out.println(e.getMessage());
                }
            }}
        else{
            List<Menu> menuList=menuService.findByGroupMenuId(((Number) menuMap.get("parent")).longValue());
            Menu menu1=menuService.getMenuById(((Number) menuMap.get("id")).longValue());
            tmp=menu1.getMenuOrder();
            try {
                Menu nextOrder = menuList.stream().filter(p->p.getMenuOrder()==tmp + 1 && p.getIsActive()).findFirst().get();
                changeOrder=menu1.getMenuOrder();
                menu1.setMenuOrder(nextOrder.getMenuOrder());
                nextOrder.setMenuOrder(changeOrder);
                menuService.add(nextOrder);
                menuService.add(menu1);
            }catch (NoSuchElementException e){
                try {
                    List<GroupMenu> grpmenus=groupMenuService.getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                    GroupMenu nextGroupmenu=grpmenus.stream().filter(p->p.getMenuOrder()==tmp+1 && p.getIsActive()).findFirst().get();
                    changeOrder=menu1.getMenuOrder();
                    menu1.setMenuOrder(nextGroupmenu.getMenuOrder());
                    nextGroupmenu.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(nextGroupmenu);
                    menuService.add(menu1);
                }catch (Exception e1){
                    System.out.println(e1);
                }

            }
        }
        return ResponseEntity.ok("ok");
    }

    @PostMapping("/moveToParent")
    public ResponseEntity<?> moveToParent(@RequestBody Object menu){
        Map<String,Integer> map=Map.copyOf((Map<String, Integer>) menu);
        AbstractMenu groupMenu;
        GroupMenu parent=groupMenuService.getGroupMenuById(map.get("newParentId").longValue()).get();

        try {
             groupMenu = groupMenuService.getGroupMenuById(map.get("itemId").longValue()).get();

        }catch (NoSuchElementException e){
            try{
                groupMenu=menuService.getMenuById(map.get("itemId").longValue());
            }catch (Exception e1){
                System.out.println(e1.getMessage());
                return ResponseEntity.badRequest().body("l'element n'existe pas");
            }

        }
        if(groupMenu instanceof GroupMenu){
            GroupMenu groupMenu1=(GroupMenu) groupMenu;
            if(groupMenu1.getParent()!=null){
                GroupMenu parent1=groupMenuService.getGroupMenuById(groupMenu1.getParent().getId()).get();
                System.out.println("range : "+parent1.getSous_menus().indexOf(groupMenu1)+ "whole range : "+parent1.getSous_menus().size());
                if(!parent1.getSous_menus().isEmpty()){
                    for(int i=parent1.getSous_menus().indexOf(groupMenu1);i<parent1.getSous_menus().size();i++){
                        parent1.getSous_menus().get(i).setMenuOrder(parent1.getSous_menus().get(i).getMenuOrder()-1);
                    }
                    parent1.getSous_menus().remove(groupMenu1);
                    groupMenuService.addGroupMenu(parent1);
                }


            }else{
                List<GroupMenu> groupMenus = groupMenuService.getAllGroupMenu()
                        .stream().filter(p -> p.getParent() == null).toList();

                for (int i = groupMenus.indexOf(groupMenu); i < groupMenus.size(); i++) {
                    GroupMenu g = groupMenus.get(i);
                    g.setMenuOrder(g.getMenuOrder() - 1);
                    groupMenuService.addGroupMenu(g);
                }
            }
            groupMenu1.setParent(groupMenuService.getGroupMenuById(map.get("newParentId").longValue()).get());
            groupMenu1.setMenuOrder(parent.getSous_menus().size()+1);
            groupMenuService.addGroupMenu(groupMenu1);
            parent.getSous_menus().add(groupMenu1);
            groupMenuService.addGroupMenu(parent);
        }else {
            Menu menu1 = (Menu) groupMenu;
            GroupMenu parent1 = groupMenuService.getGroupMenuById(menu1.getGroupeMenu().getId()).get();

            if(!parent1.getSous_menus().isEmpty()){
                for(int i=parent1.getSous_menus().indexOf(menu1);i<parent1.getSous_menus().size();i++){
                    parent1.getSous_menus().get(i).setMenuOrder(parent1.getSous_menus().get(i).getMenuOrder()-1);
                }
                parent1.getSous_menus().remove(menu1);
                groupMenuService.addGroupMenu(parent1);
            }
            menu1.setGroupeMenu(groupMenuService.getGroupMenuById(map.get("newParentId").longValue()).get());
            menu1.setMenuOrder(parent.getSous_menus().size()+1);
            menuService.add(menu1);
            parent.getSous_menus().add(menu1);
            groupMenuService.addGroupMenu(parent);
        }
        return ResponseEntity.ok("ok");
    }

    @Transactional
    protected void recursiveDelete(Long id,Long portail_id) {
        AbstractMenu menu;
        try {
            menu = groupMenuService.getGroupMenuById(id).orElseThrow();
        }catch (NoSuchElementException e){
            menu = menuService.getMenuById(id);
        }
        if(menu instanceof GroupMenu){
            GroupMenu groupMenu = (GroupMenu) menu;
            if(groupMenu.getParent() == null) {
                List<GroupMenu> groupMenus = portailService.getPortail(portail_id).getGroupMenu().stream().filter(g->g.getParent()==null).toList();;

                for (int i = groupMenus.indexOf(groupMenu); i < groupMenus.size(); i++) {
                    GroupMenu g = groupMenus.get(i);
                    g.setMenuOrder(g.getMenuOrder() - 1);
                    groupMenuService.addGroupMenu(g);
                }
            }
            else {
                int maxMenuOrder = groupMenuService.getGroupMenuById(groupMenu.getParent().getId())
                        .get().getSous_menus().stream()
                        .map(AbstractMenu::getMenuOrder)
                        .max(Integer::compareTo)
                        .orElse(0);
                for(int i=groupMenu.getMenuOrder(); i<=maxMenuOrder ; i++){
                    final int menuOrderi = i;
                    AbstractMenu a=groupMenuService.getGroupMenuById(groupMenu.getParent().getId()).get().getSous_menus().stream()
                            .filter(p->p.getMenuOrder()==menuOrderi).findFirst().orElseThrow();
                    if(a instanceof GroupMenu){
                        a.setMenuOrder(a.getMenuOrder()-1);
                        groupMenuService.addGroupMenu((GroupMenu) a);
                    }else {
                        a.setMenuOrder(a.getMenuOrder()-1);
                        menuService.add((Menu) a);
                    }
                }
            }

            if (!groupMenu.getSous_menus().isEmpty()) {
                for (AbstractMenu p : groupMenu.getSous_menus()) {
                    if (p instanceof GroupMenu) {
                        recursiveDelete(p.getId(),portail_id);

                    } else {
                        p.setActive(false);
                        p.setMenuOrder(0);
                        menuService.add((Menu) p);
                    }
                }
                groupMenu.setActive(false);
                groupMenu.setMenuOrder(0);
                groupMenuService.addGroupMenu(groupMenu);
            }else{
                groupMenu.setActive(false);
                groupMenu.setMenuOrder(0);
                groupMenuService.addGroupMenu(groupMenu);
            }


        }else {
            menu.setActive(false);
            menu.setMenuOrder(null);
            menuService.add((Menu) menu);
            Modification modification = new Modification();
            modification.setDate_creation(LocalDateTime.now());
            modification.getMenus().add((Menu) menu);
            modification.setAction("Delete");
            modification.setUser(menu.getCreePar());
            modification.setPortails(List.of(portailService.getPortail(portail_id)));
            modification.setDescription("supprimer le groupe menu " + menu.getTitle());
            modification.setPortail_name(portailService.getPortail(portail_id).getNom());
            modification.setMenu_name(menu.getTitle());
            modificationService.addModification(modification);
        }

    }



    @DeleteMapping("/delete/{id}")
    @Transactional
    public ResponseEntity<?> delete(@PathVariable Long id,@RequestParam Long id_portail) {

        Optional<GroupMenu> groupMenuOptional = groupMenuService.getGroupMenuById(id);

        if(groupMenuOptional.isPresent()) {

            try {
                    recursiveDelete(id,id_portail);

                return ResponseEntity.ok("Le groupe menu a été supprimé avec succès");
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Erreur lors de la suppression: " + e.getMessage());
            }
        } else {
            try {
                Menu menu= menuService.getMenuById(id);
                int index=menu.getMenuOrder();
                int max=groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get().getSous_menus().stream().map(AbstractMenu::getMenuOrder).max(Integer::compareTo).orElse(0);
                for(AbstractMenu m:groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get().getSous_menus()){
                    if(m.getMenuOrder()>index){
                        if (m instanceof Menu) {
                            m.setMenuOrder(m.getMenuOrder()-1);
                            menuService.add((Menu) m);
                        }else{
                            m.setMenuOrder(m.getMenuOrder()-1);
                            groupMenuService.addGroupMenu((GroupMenu) m);
                            System.out.println("m is a group menu");
                        }
                    }
                }

//                groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get().getSous_menus().forEach(u-> System.out.println(u.getTitle()));
               /* for(int i=groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get().getSous_menus().indexOf(menu) ; i<groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get().getSous_menus().size() ; i++){
                    AbstractMenu m=groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get().getSous_menus().get(i);
                    System.out.println(m.getTitle());
                        if (m instanceof Menu) {
                            m.setMenuOrder(m.getMenuOrder()-1);
                            menuService.add((Menu) m);
                        }else{
                            m.setMenuOrder(m.getMenuOrder()-1);
                            groupMenuService.addGroupMenu((GroupMenu) m);
                            System.out.println("m is a group menu");
                        }




                }*/
                menu.setActive(false);
                menu.setMenuOrder(0);
                menuService.add(menu);

                Modification modification = new Modification();
                modification.setDate_creation(LocalDateTime.now());
                modification.getMenus().add(menu);
                modification.setAction("Delete");
                modification.setUser(menu.getCreePar());
                modification.setPortails(List.of(portailService.getPortail(id_portail)));
                modification.setDescription("supprimer le menu " + menu.getTitle());
                modification.setPortail_name(portailService.getPortail(id_portail).getNom());
                modification.setMenu_name(menu.getTitle());
                modificationService.addModification(modification);

                return ResponseEntity.ok("Le menu a été supprimé avec succès");
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Erreur lors de la suppression: " + e.getMessage());
            }
        }
    }
}
