package com.pfe.backend.Controllers;

import com.pfe.backend.Entities.AbstractMenu;
import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Service.GroupMenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/groupmenu")
public class GroupMenuController {
    @Autowired
    GroupMenuService groupMenuService;
    @PostMapping("/add")
    public ResponseEntity<?> add(@RequestBody GroupMenu groupMenu) {
        try {
            if(groupMenu.getParent()!=null){
                GroupMenu parent = groupMenuService.getGroupMenuById(groupMenu.getParent().getId()).get();
//                GroupMenu save = groupMenuService.addGroupMenu(groupMenu);
                List<AbstractMenu> sous_menu = parent.getSous_menus();
                if(sous_menu==null){
                    sous_menu = new ArrayList<>();
                }
                sous_menu.add(groupMenu);
                parent.setSous_menus(sous_menu);
                return ResponseEntity.ok(groupMenuService.addGroupMenu(parent));
            }else{
            GroupMenu saved = groupMenuService.addGroupMenu(groupMenu);
            return ResponseEntity.ok(saved);}
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
