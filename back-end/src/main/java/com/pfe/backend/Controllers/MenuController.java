package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.AbstractMenu;
import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Entities.Menu;
import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Repositories.MenuRepository;
import com.pfe.backend.Service.GroupMenuService;
import com.pfe.backend.Service.MenuService;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationController;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.views.menu_portail_view;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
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

    @JsonView(menu_portail_view.withoutGroupMenu.class)
    @GetMapping("/getAll")
    public List<Menu> getAll() {
        return menuService.getAllMenu();
    }
    @PostMapping("/add")
    @JsonView(menu_portail_view.withGroupMenu.class)
    public Menu add(@RequestBody Menu menu){
        List<AbstractMenu> abmenus=new ArrayList<>();
        abmenus.add(menu);
        List<Menu> menus=new ArrayList<>();
        menus.add(menu);
        menu.setCree_par(authenticationService.getCurrentUser().get());
        Menu m=menuService.add(menu);

        for(Portail portail : menu.getPortails()){
            Portail p= portailService.getPortail(portail.getId()).get();
            p.setMenus(menus);
            portailService.savePortail(p);
        }


        GroupMenu g=groupMenuService.getGroupMenuById(menu.getGroupeMenu().getId()).get();
        g.getSous_menus().add(menu);
        groupMenuService.addGroupMenu(g);

        return m;
    }
    @JsonView(menu_portail_view.withoutGroupMenu.class)
    @GetMapping("/getById/{id}")
    public Menu getById(@PathVariable Long id){
        return menuService.getMenuById(id);
    }
}
