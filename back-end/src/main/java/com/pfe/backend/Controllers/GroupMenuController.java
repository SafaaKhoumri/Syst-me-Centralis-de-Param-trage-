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
//import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.swing.text.html.parser.Entity;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
    @PostMapping("/add")
    public ResponseEntity<?> add(@RequestBody GroupMenu groupMenu ,@RequestParam(required = false) Long id_portail) {
        groupMenu.setCreePar(authenticationService.getCurrentUser().get());
        System.out.println(groupMenu.getMenuOrder());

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
                return ResponseEntity.ok(groupMenuService.addGroupMenu(parent));//save our update
            }else{
                Portail portail=portailService.getPortail(id_portail).get();
                portail.getGroupMenu().add(groupMenu);
                GroupMenu saved = groupMenuService.addGroupMenu(groupMenu);
            return ResponseEntity.ok(saved);}
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @JsonView(menu_portail_view.MenuWithoutGroupMenu.class)
    @GetMapping("/getById/{id}")
    public GroupMenu getById(@PathVariable Long id) {
        return groupMenuService.getGroupMenuById(id).get();
    }

    @PostMapping("/update/{id}")
    public ResponseEntity<?> Update(@PathVariable Long id, @RequestBody GroupMenu groupMenu){
        GroupMenu groupMenu1=groupMenuService.getGroupMenuById(id).get();
        groupMenu1.setTitle(groupMenu.getTitle());

    }

    @JsonView(menu_portail_view.getAllGroupMenu_to_frontend.class)
    @GetMapping("getall")
    public List<GroupMenu> getAllGroupMenu(){
        return groupMenuService.getAllGroupMenu();
    }

    @JsonView(menu_portail_view.getAllGroupMenu_to_frontend.class)
    @GetMapping("/getAll")
    public Map<Object , List<Map<Object,Object>>> getAll() {
        Map<Object , List<Map<Object,Object>>> data=new HashMap<>();

        List<Map<Object,Object>> Listportail=new ArrayList<>();
        for(Portail p:portailService.getAllPortail()){
            if(p.getGroupMenu().isEmpty()){
                data.put(p.getId(),null);
                continue;
            };
        for(GroupMenu g:p.getGroupMenu()){
            Map<Object,Object> groupMenuMap=new HashMap<>();
            if(g.getParent()==null){
            groupMenuMap.put("id",g.getId());
            groupMenuMap.put("title",g.getTitle());
            groupMenuMap.put("createdBy",g.getCreePar().getFullname());
            groupMenuMap.put("active",g.getActif());
            groupMenuMap.put("menuOrder",g.getMenuOrder());
            groupMenuMap.put("sous_menus",g.getSous_menus());
            Listportail.add(groupMenuMap);}


        }
            data.put(p.getId(),Listportail);
        }
        return data;

    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id){
        groupMenuService.deleteGroupMenu(id);
        return ResponseEntity.ok("l'objet est supprime ");
    }

    @PostMapping("/moveup")
    public ResponseEntity<?> moveup(@RequestBody Object menu){
        ObjectMapper mapper = new ObjectMapper();
        final int tmp;
        int changeOrder;

        // Convertir l'objet en une map JSON
        Map<String, Object> menuMap = mapper.convertValue(menu, new TypeReference<Map<String, Object>>() {});
        if(!menuMap.containsKey("url") ){
            if(menuMap.containsKey("parent")){

                System.out.println(menuMap.get("parent"));
               List<GroupMenu> groupMenu=groupMenuService.getGroupMenuByParentId(((Number) menuMap.get("parent")).longValue());
                GroupMenu groupMenu1=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp=groupMenu1.getMenuOrder();
                try{
                    GroupMenu previous=groupMenu.stream().filter(p->p.getMenuOrder()==tmp-1).findFirst().get();
                    changeOrder=groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(previous.getMenuOrder());
                    previous.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    groupMenuService.addGroupMenu(previous);

                }catch (Exception e){
                    System.out.println(e.getMessage());
                }
            }else if(!menuMap.containsKey("parent")) {
                List<GroupMenu> groupMenu = groupMenuService.getAllGroupMenu().stream().filter(g->g.getParent()==null).toList();
                GroupMenu groupMenuTarget=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenuTarget.getMenuOrder();
                try {
                    GroupMenu previousOrder = groupMenu.stream().filter(g->g.getMenuOrder()==tmp - 1).findFirst().get();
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
            Menu menu1=menuService.getMenuById(((Number) menuMap.get("id")).longValue());
            tmp=menu1.getMenuOrder();
            try {
                Menu previousOrder = menuService.getMenuByMenu_order(tmp - 1);
                changeOrder=menu1.getMenuOrder();
                menu1.setMenuOrder(previousOrder.getMenuOrder());
                previousOrder.setMenuOrder(changeOrder);
                menuService.add(previousOrder);
                menuService.add(menu1);
            }catch (Exception e){
                System.out.println("tu ne peux pas deplacer ce menu en bas");
            }
        }
        return ResponseEntity.ok("ok");
    }

    @PostMapping("/movedown")
    public ResponseEntity<?> movedown(@RequestBody Object menu){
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
                    GroupMenu next=groupMenu.stream().filter(p->p.getMenuOrder()==tmp+1).findFirst().get();
                    changeOrder=groupMenu1.getMenuOrder();
                    groupMenu1.setMenuOrder(next.getMenuOrder());
                    next.setMenuOrder(changeOrder);
                    groupMenuService.addGroupMenu(groupMenu1);
                    groupMenuService.addGroupMenu(next);

                }catch (Exception e){
                    System.out.println(e.getMessage());
                }
            }else if(!menuMap.containsKey("parent")) {
                List<GroupMenu> groupMenu = groupMenuService.getAllGroupMenu().stream().filter(g->g.getParent()==null).toList();
                GroupMenu groupMenuTarget=groupMenu.stream().filter(g->g.getId()==((Number) menuMap.get("id")).longValue()).findFirst().get();
                tmp = groupMenuTarget.getMenuOrder();
                try {
                    GroupMenu previousOrder = groupMenu.stream().filter(g->g.getMenuOrder()==tmp + 1).findFirst().get();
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
            Menu menu1=menuService.getMenuById(((Number) menuMap.get("id")).longValue());
            tmp=menu1.getMenuOrder();
            try {
                Menu previousOrder = menuService.getMenuByMenu_order(tmp + 1);
                changeOrder=menu1.getMenuOrder();
                menu1.setMenuOrder(previousOrder.getMenuOrder());
                previousOrder.setMenuOrder(changeOrder);
                menuService.add(previousOrder);
                menuService.add(menu1);
            }catch (Exception e){
                System.out.println("tu ne peux pas deplacer ce menu en haut");
            }
        }
        return ResponseEntity.ok("ok");
    }
}
