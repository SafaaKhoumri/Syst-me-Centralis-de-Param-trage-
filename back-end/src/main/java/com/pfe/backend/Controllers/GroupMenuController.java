package com.pfe.backend.Controllers;

import com.pfe.backend.DTOs.GroupMenuDTO;
import com.pfe.backend.Entities.AbstractMenu;
import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Service.GroupMenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/groupmenu")
public class GroupMenuController {
    @Autowired
    GroupMenuService groupMenuService;
    GroupMenuDTO groupMenuDTO=new GroupMenuDTO();
    @PostMapping("/add")
    public ResponseEntity<?> add(@RequestBody GroupMenu groupMenu) {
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
            GroupMenu saved = groupMenuService.addGroupMenu(groupMenu);
            return ResponseEntity.ok(saved);}
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping("/getById/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {

        return ResponseEntity.ok(groupMenuService.getGroupMenuById(id));
    }
}
