package com.pfe.backend;

import com.pfe.backend.Entities.*;
import com.pfe.backend.Enum.typeValidate;
import com.pfe.backend.Repositories.*;
import com.pfe.backend.Service.MenuService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.user.Role;
import com.pfe.backend.user.User;
import com.pfe.backend.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {
    @Autowired
    UserRepository utilisateurRepo;
    @Autowired
    PasswordEncoder passwordEncoder;
    @Autowired
    PortailRepository portailRepo;
    @Autowired
    GroupMenuRepo groupMenuRepo;
    @Autowired
    MenuRepository menuRepo;
    @Autowired
    AuthenticationService authenticationService;
    @Autowired
    private MenuService menuService;
    @Autowired
    RoleRepository roleRepository;

    @Override
    public void run(String... args) throws Exception {
        com.pfe.backend.Entities.Role impo = new com.pfe.backend.Entities.Role();
        impo.setNom("Importateur");
        roleRepository.save(impo);
        com.pfe.backend.Entities.Role expo = new com.pfe.backend.Entities.Role();
        expo.setNom("Exportateur");
        roleRepository.save(expo);
        com.pfe.backend.Entities.Role trans = new com.pfe.backend.Entities.Role();
        trans.setNom("Transitaire");



        User utilisateur = new User();
        utilisateur.setFullname("Amine");
        utilisateur.setCin("BJ889900");
        utilisateur.setEmail("Amine@gmail.com");
        utilisateur.setMatricule("xxv567");
        utilisateur.setPassword(passwordEncoder.encode("Amine"));
        utilisateur.setRole(Role.ADMIN);
        utilisateurRepo.save(utilisateur);

        com.pfe.backend.Entities.Role importateur = new com.pfe.backend.Entities.Role();
        importateur.setNom("Importateur");
        roleRepository.save(importateur);

        com.pfe.backend.Entities.Role transitaire = new com.pfe.backend.Entities.Role();
        transitaire.setNom("Transitaire");
        roleRepository.save(transitaire);

        com.pfe.backend.Entities.Role douanier = new com.pfe.backend.Entities.Role();
        douanier.setNom("Douanier");
        roleRepository.save(douanier);

        com.pfe.backend.Entities.Role administrateur = new com.pfe.backend.Entities.Role();
        administrateur.setNom("Administrateur");
        roleRepository.save(administrateur);

        // Ajouter un portail avec des groupe de menu et des menus dedans

        List<GroupMenu> groupMenus = new ArrayList<>();

        Portail portail = new Portail();
        portail.setNom("Portail 1");
        portail.getRole().add(transitaire);
        portail.setUtilisateur(utilisateur);
        portail.setCode("4c494e99-fa24-4125-8b4a-4515d74b7094");
        portail.setIsActive(true);
        portail.setIsValid(typeValidate.VALIDATE);
        portail.setGroupMenu(null);
        portailRepo.save(portail);

        GroupMenu groupMenu = new GroupMenu();
        groupMenu.setTitle("grp1");
        groupMenu.setParent(null);
        groupMenu.setActive(true);
        groupMenu.setCreePar(utilisateur);
        groupMenu.setMenuOrder(groupMenuRepo.findAll().size() + 1);
        groupMenu.setRole(null);
        groupMenu.setSous_menus(null);
        groupMenus.add(groupMenu);
        groupMenuRepo.save(groupMenu);

        GroupMenu groupMenu1 = new GroupMenu();
        groupMenu1.setTitle("grp2");
        groupMenu1.setParent(null);
        groupMenu1.setActive(true);
        groupMenu1.setCreePar(utilisateur);
        groupMenu1.setMenuOrder(groupMenuRepo.findAll().size() + 1);
        groupMenu1.setRole(null);
        groupMenu1.setSous_menus(new ArrayList<>());
        groupMenus.add(groupMenu1);
        groupMenuRepo.save(groupMenu1);

        GroupMenu groupMenu2 = new GroupMenu();
        groupMenu2.setTitle("grp3");
        groupMenu2.setParent(groupMenu1);
        groupMenu2.setActive(true);
        groupMenu2.setCreePar(utilisateur);
        groupMenu2.setMenuOrder(1);
        groupMenu2.setRole(null);
        groupMenu2.setSous_menus(null);
        groupMenus.add(groupMenu2);
        groupMenuRepo.save(groupMenu2);
        groupMenu1.getSous_menus().add(groupMenu2);
        groupMenuRepo.save(groupMenu1);

        Menu menu = new Menu();
        menu.setTitle("menu1");
        menu.setRole(null);
        menu.setMenuOrder(1);
        menu.setActive(true);
        menu.setCreePar(utilisateur);
        menu.setPortails(List.of(portail));
        menu.setGroupeMenu(groupMenu2);
        menu.setUrl("/test1");
        menuRepo.save(menu);

        groupMenu2.setSous_menus(new ArrayList<>());
        groupMenu2.getSous_menus().add(menu);
        groupMenuRepo.save(groupMenu2);

        GroupMenu groupMenu3 = new GroupMenu();
        groupMenu3.setTitle("grp4");
        groupMenu3.setParent(groupMenu1);
        groupMenu3.setCreePar(utilisateur);
        groupMenu3.setActive(true);
        groupMenu3.setMenuOrder(2);
        groupMenu3.setRole(null);
        groupMenu3.setSous_menus(new ArrayList<>());
        groupMenuRepo.save(groupMenu3);
        groupMenus.add(groupMenu3);
        GroupMenu g = groupMenuRepo.findById(groupMenu1.getId()).get();
        g.getSous_menus().add(groupMenu3);
        groupMenuRepo.save(g);

        Menu menu1 = new Menu();
        menu1.setTitle("menu2");
        menu1.setRole(null);
        menu1.setMenuOrder(2);
        menu1.setCreePar(utilisateur);
        menu1.setActive(true);
        menu1.setPortails(List.of(portail));
        menu1.setGroupeMenu(groupMenu2);
        menu1.setUrl("/test2");
        menuRepo.save(menu1);
        groupMenu2.getSous_menus().add(menu1);
        groupMenuRepo.save(groupMenu2);

        Menu menu2 = new Menu();
        menu2.setTitle("menu3");
        menu2.setRole(null);
        menu2.setMenuOrder(3);
        menu2.setCreePar(utilisateur);
        menu2.setActive(true);
        menu2.setPortails(List.of(portail));
        menu2.setGroupeMenu(groupMenu2);
        menu2.setUrl("/test3");
        menuRepo.save(menu2);
        groupMenu2.getSous_menus().add(menu2);
        groupMenuRepo.save(groupMenu2);

        GroupMenu groupMenu4 = new GroupMenu();
        groupMenu4.setTitle("grp5");
        groupMenu4.setParent(groupMenu1);
        groupMenu4.setActive(true);
        groupMenu4.setCreePar(utilisateur);
        groupMenu4.setMenuOrder(3);
        groupMenu4.setRole(null);
        groupMenu4.setSous_menus(new ArrayList<>());
        groupMenuRepo.save(groupMenu4);
        groupMenus.add(groupMenu4);
        GroupMenu g1 = groupMenuRepo.findById(groupMenu1.getId()).get();
        g1.getSous_menus().add(groupMenu4);
        groupMenuRepo.save(g1);

        portail.setGroupMenu(groupMenus);
        portailRepo.save(portail);

        Portail portail1 = new Portail();
        portail1.setNom("Portail 2");
        portail1.getRole().add(importateur);
        portail1.setUtilisateur(utilisateur);
        portail1.setIsValid(typeValidate.VALIDATE);
        portail1.setIsActive(true);
        portail1.getGroupMenu().add(groupMenu1);
        portailRepo.save(portail1);

    }
}
