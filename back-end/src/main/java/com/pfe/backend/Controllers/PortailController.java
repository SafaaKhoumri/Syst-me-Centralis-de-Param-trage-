package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.*;
import com.pfe.backend.Enum.typeValidate;
import com.pfe.backend.Repositories.PortailRepository;
import com.pfe.backend.Repositories.RoleRepository;
import com.pfe.backend.Service.*;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import jakarta.persistence.EntityManager;

@RestController
@RequestMapping("/Portail")
public class PortailController{
    @Autowired
    PortailService portailService;

    @Autowired
    AuthenticationService authenticationService;

    @Autowired
    private PortailRepository portailRepository;

    @Autowired
    private RoleRepository roleRepository;
    @Autowired
    private EntityManager entityManager;
    @Autowired
    private GroupMenuService groupMenuService;
    @Autowired
    private ModificationService modificationService;
    @Autowired
    private MenuService menuService;
    @Autowired
    private ChatbotMessagesStoreService chatbotMessagesStoreService;

    private static final Logger logger = LoggerFactory.getLogger(PortailController.class);

    @PostMapping("/add")
    public ResponseEntity<?> addPortail(@RequestBody Map<String, Object> request) {
        try {
            logger.info("Tentative d'ajout d'un portail: {}", request);

            // Vérifier si l'utilisateur est authentifié
            Optional<User> currentUser = authenticationService.getCurrentUser();
            if (currentUser.isEmpty()) {
                logger.error("Erreur d'authentification: utilisateur non trouvé");
                return ResponseEntity.status(401).body("Utilisateur non authentifié");
            }

            // Extraire le nom du portail
            String nom = (String) request.get("nom");
            if (nom == null || nom.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Le nom du portail est requis");
            }

            // Extraire les rôles
            List<Integer> roleIds;
            try {
                if (request.get("role") == null) {
                    return ResponseEntity.badRequest().body("La liste des rôles est requise");
                }

                Object roleObject = request.get("role");
                logger.info("Type de l'objet role: {}", roleObject.getClass().getName());
                logger.info("Contenu de l'objet role: {}", roleObject);

                if (roleObject instanceof List) {
                    List<?> roleList = (List<?>) roleObject;
                    roleIds = roleList.stream()
                            .map(item -> {
                                if (item instanceof Map) {
                                    Map<?, ?> itemMap = (Map<?, ?>) item;
                                    Object idObj = itemMap.get("id");
                                    return Integer.parseInt(idObj.toString());
                                } else {
                                    logger.warn("Élément de role inattendu: {}", item);
                                    return null;
                                }
                            })
                            .filter(Objects::nonNull)
                            .collect(Collectors.toList());
                } else {
                    return ResponseEntity.badRequest().body("Format des rôles invalide");
                }
            } catch (Exception e) {
                logger.error("Erreur lors du traitement des rôles", e);
                return ResponseEntity.badRequest().body("Erreur lors du traitement des rôles: " + e.getMessage());
            }

            // Récupérer les objets Role correspondants
            List<Role> roles = roleIds.stream()
                    .map(id -> {
                        Optional<Role> role = roleRepository.findById(Long.valueOf(id));
                        if (role.isEmpty()) {
                            logger.warn("Rôle non trouvé avec l'ID: {}", id);
                        }
                        return role.orElse(null);
                    })
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());

            if (roles.isEmpty()) {
                return ResponseEntity.badRequest().body("Aucun rôle valide n'a été fourni");
            }

            // Créer le nouveau portail
            Portail portail = new Portail();
            portail.setNom(nom);
            portail.setDate_creation(LocalDateTime.now());
            portail.setUtilisateur(currentUser.get());
            portail.setIsActive(true);
            portail.setIsValid(request.get("role_utilisateur").equals("ADJOINT") ? typeValidate.WAITING : typeValidate.VALIDATE);
            portail.setRole(roles);
            Portail savedPortail = portailService.savePortail(portail);
            logger.info("Portail créé avec succès: {}", savedPortail.getId());
            if (portail.getIsValid()==typeValidate.VALIDATE) {


                // Tracer l'ajout du portail dans la table Modification
                Modification modification = new Modification();
                modification.getPortails().add(savedPortail);
                LocalDateTime currentDateTime = LocalDateTime.now();
                modification.setDate_creation(currentDateTime);
                modification.setUser(currentUser.get());
                modification.setAction("Create");
                modification.setPortail_name(savedPortail.getNom());
                modification.setDescription("Ajout du portail " + savedPortail.getNom());
                modification.setMenu_name(null);
                modificationService.addModification(modification);
            }


            return ResponseEntity.ok("le portail est ajouté avec succès: ");
        } catch (Exception e) {
            logger.error("Erreur lors de l'ajout du portail", e);
            return ResponseEntity.badRequest().body("Erreur lors de l'ajout du portail: " + e.getMessage());
        }
    }

    @PostMapping("/update/{id}")
    public ResponseEntity<?> updatePortail(@PathVariable Long id, @RequestBody Object data) {
        Map<String,Object> map=Map.copyOf((Map<String, Object>) data);
        Portail portail= portailService.getPortail(id);
       List<Role> roles = new ArrayList<>();
        System.out.println(map);
        portail.setNom(map.get("name").toString());
        List<Map<String,Object>> roleList = (List<Map<String, Object>>) map.get("role");
        for(Map<String,Object> r:roleList ){
            Role role = new Role();
            role.setId(Long.valueOf(r.get("id").toString()));
            role.setNom(r.get("nom").toString());
            roles.add(role);
        }
        portail.setRole(roles);
        portailService.savePortail(portail);
        return ResponseEntity.ok("Portail mis à jour avec succès: " + id);
    }


    protected void recursiveDelete(Long id_portail, Long id) {
        Portail portail = new Portail();
            if (id == null) {
                portail = portailRepository.findById(id_portail).get();
                if (portail.getGroupMenu() == null) {
                    portail.setIsActive(false);
                } else {
                    List<GroupMenu> groupMenus = portail.getGroupMenu().stream().filter(g-> g.getParent() == null).toList();
                    for (GroupMenu groupMenu : groupMenus) {
                        if (!groupMenu.getSous_menus().isEmpty()) {
                            for (AbstractMenu sousMenu : groupMenu.getSous_menus()) {
                                recursiveDelete(id_portail, sousMenu.getId());
                            }
                            groupMenu.setActive(false);
                        } else {
                            groupMenu.setActive(false);

                        }

                    }

                }
            }else{
                if(groupMenuService.getGroupMenuById(id).isPresent()){
                        GroupMenu groupMenu = groupMenuService.getGroupMenuById(id).get();
                        if (!groupMenu.getSous_menus().isEmpty()) {
                            for (AbstractMenu sousMenu : groupMenu.getSous_menus()) {
                                recursiveDelete(id_portail, sousMenu.getId());
                            }
                            groupMenu.setActive(false);
                        } else {
                           groupMenu.setActive(false);

                        }
                } else{
                    menuService.getMenuById(id).setActive(false);
                    }
                }



    }


    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePortail(@PathVariable Long id) {
        Optional<User> currentUser = authenticationService.getCurrentUser();
        Portail portail= portailService.getPortail(id);
        portail.setIsActive(false);
        portailService.savePortail(portail);
        recursiveDelete(id,null);
        // Tracer suppression du portail dans la table Modification
        Modification modification = new Modification();
        modification.getPortails().add(portail);
        LocalDateTime currentDateTime = LocalDateTime.now();
        modification.setDate_creation(currentDateTime);
        modification.setUser(currentUser.get());
        modification.setAction("Delete");
        modification.setPortail_name(portail.getNom());
        modification.setDescription("Suppression du portail " + portail.getNom());
        modification.setMenu_name(null);
        modificationService.addModification(modification);

            return ResponseEntity.ok().body("Portail supprimé avec succès");
    }

    @JsonView(menu_portail_view.PortailView.class)
    @GetMapping("/getById/{id}")
    public ResponseEntity<Object> getPortailById(@PathVariable Long id) {
            Portail portail = portailService.getPortail(id);

            // Créer une réponse formatée pour être cohérente avec getAll
            Map<String, Object> response = new HashMap<>();
            response.put("id", portail.getId());
            response.put("nom", portail.getNom());
            response.put("name", portail.getNom()); // Pour la cohérence avec le frontend
            response.put("date_creation", portail.getDate_creation());
            response.put("date", portail.getDate_creation()); // Pour la cohérence avec le frontend
            response.put("roles", portail.getRole()); // Pour la cohérence avec le frontend
            response.put("menus", portail.getMenus() != null ? portail.getMenus() : new ArrayList<>());

            if (portail.getUtilisateur() != null) {
                response.put("utilisateur", Map.of(
                        "id", portail.getUtilisateur().getId(),
                        "fullname", portail.getUtilisateur().getFullname()));
                response.put("createdBy", portail.getUtilisateur().getFullname());
            }

            return ResponseEntity.ok(portail);

    }

    public Map<Object, Object> recursiveSousMenu(AbstractMenu groupMenu) {
        Map<Object, Object> sousMenuMap = new HashMap<>();
        sousMenuMap.put("id", ((GroupMenu) groupMenu).getId());
        sousMenuMap.put("title", ((GroupMenu)groupMenu).getTitle());
        sousMenuMap.put("menuOrder", ((GroupMenu)groupMenu).getMenuOrder());
        sousMenuMap.put("role", ((GroupMenu)groupMenu).getRole());



        // Récursion corrigée
        if(groupMenu instanceof GroupMenu){

        if (((GroupMenu) groupMenu).getSous_menus() != null && !((GroupMenu) groupMenu).getSous_menus().isEmpty()) {
            sousMenuMap.put("sous_menus",
                    ((GroupMenu) groupMenu).getSous_menus().stream()
                            .map(sous -> { if (sous instanceof GroupMenu) {
                                return recursiveSousMenu(sous);
                            } else {
                                // Cas où ce n'est pas un GroupMenu
                                Map<Object, Object> defaultMap = new HashMap<>();
                                defaultMap.put("id", sous.getId());
                                defaultMap.put("title", sous.getTitle());
                                defaultMap.put("url", ((Menu) sous).getUrl());
                                defaultMap.put("menuOrder", sous.getMenuOrder());
                                defaultMap.put("role", ((Menu) sous).getRole());
                                defaultMap.put("creePar", sous.getCreePar() != null ? sous.getCreePar().getFullname() : "N/A");
                                defaultMap.put("isActive", sous.getIsActive());


                                // Ajoutez d'autres propriétés selon vos besoins
                                return defaultMap;
                            }})  // ✅ Retourne le résultat
                            .toList()
            );
        } else {
            sousMenuMap.put("sous_menus", new ArrayList<>());  // Liste vide si pas de sous-menus
        }
        }

        return sousMenuMap;
    }

    @GetMapping("/getAll")
    public List<Map<Object, Object>> listPortail() {
        List<Map<Object, Object>> data = new ArrayList<>();

        for (Portail p : portailService.getAllPortail()) {
            if(!p.getIsActive() || p.getIsValid()==typeValidate.REFUSED || p.getIsValid()==typeValidate.WAITING)
                continue;

            Map<Object, Object> portailMap = new HashMap<>();
            portailMap.put("id", p.getId());
            portailMap.put("name", p.getNom());
            portailMap.put("nom", p.getNom()); // Ajouter aussi 'nom' pour la cohérence
            portailMap.put("date", p.getDate_creation());
            portailMap.put("date_creation", p.getDate_creation()); // Ajouter aussi 'date_creation' pour la cohérence
            portailMap.put("createdBy", p.getUtilisateur() != null ? p.getUtilisateur().getFullname() : "N/A");
            portailMap.put("menus", p.getMenus() != null ? (long) p.getMenus().size() : 0L);
            portailMap.put("roles", p.getRole());
            portailMap.put("role", p.getRole()); // Ajouter aussi 'role' pour la cohérence
            portailMap.put("sous_menus", p.getGroupMenu().stream().filter(portal-> portal.getParent() == null).map(this::recursiveSousMenu).collect(Collectors.toList()));
            data.add(portailMap);
        }
        return data;
    }
    @GetMapping("/en-attente")
    public List<Map<Object, Object>> listPortailEnAttente() {
        List<Map<Object, Object>> data = new ArrayList<>();

        for (Portail p : portailService.getAllPortail()) {
            if(!p.getIsActive() || p.getIsValid()!=typeValidate.WAITING)
                continue;

            Map<Object, Object> portailMap = new HashMap<>();
            portailMap.put("id", p.getId());
            portailMap.put("nom", p.getNom());
            portailMap.put("utilisateur", p.getUtilisateur());
            portailMap.put("date_creation", p.getDate_creation());
            data.add(portailMap);
        }
        return data;
    }

    @PostMapping("/valider/{id}")
    public ResponseEntity<?> validerPortail(@PathVariable Long id) {
        Portail portail = portailService.getPortail(id);
        if (portail == null) {
            return ResponseEntity.notFound().build();
        }
        portail.setIsValid(typeValidate.VALIDATE);
        portailService.savePortail(portail);

        // Tracer la validation du portail dans la table Modification
        Modification modification = new Modification();
        modification.getPortails().add(portail);
        LocalDateTime currentDateTime = LocalDateTime.now();
        modification.setDate_creation(currentDateTime);
        modification.setUser(portail.getUtilisateur());
        modification.setAction("Create");
        modification.setPortail_name(portail.getNom());
        modification.setDescription("Ajout du portail " + portail.getNom());
        modification.setMenu_name(null);
        modificationService.addModification(modification);

        return ResponseEntity.ok().body("Portail validé avec succès");
    }

    @PostMapping("/refuser/{id}")
    public ResponseEntity<?> refuserPortail(@PathVariable Long id) {
        Portail portail = portailService.getPortail(id);
        portail.setIsValid(typeValidate.REFUSED);
        portailService.savePortail(portail);

        return ResponseEntity.ok().body("Portail refusé avec succès");
    }

    private void recursiveaddGroupMenu(Long id_parent, Map<Object,Object> groupMenu,Long id_portail){
        GroupMenu groupMenuParent = id_parent == null ? null : groupMenuService.getGroupMenuById(id_parent).get();
        GroupMenu groupMenu1 = new GroupMenu();
        groupMenu1.setTitle(groupMenu.get("titre").toString());
        groupMenu1.setParent(id_parent == null ? null : groupMenuService.getGroupMenuById(id_parent).get());
        groupMenu1.setActive(true);
        groupMenu1.setCreePar(authenticationService.getCurrentUser().get());
        groupMenu1.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
        groupMenu1.setRole(null);
        groupMenu1=groupMenuService.addGroupMenu(groupMenu1);
        if(groupMenuParent==null){
        }else{
            groupMenuParent.getSous_menus().add(groupMenu1);
            groupMenuService.addGroupMenu(groupMenuParent);
        }
        portailService.getPortail(id_portail).getGroupMenu().add(groupMenu1);
        if(groupMenu.get("sous_menus") != null) {
            List<Map<Object,Object>> sousMenus = (List<Map<Object, Object>>) groupMenu.get("sous_menus");
            for (Map<Object,Object> sousMenu : sousMenus) {
                if(sousMenu.containsKey("url")){
                    Menu menu = new Menu();
                    menu.setTitle(sousMenu.get("titre").toString());
                    menu.setUrl(sousMenu.get("url").toString());
                    menu.setRole(null);
                    menu.setMenuOrder(Integer.parseInt(sousMenu.get("menuOrder").toString()));
                    menu.setCreePar(authenticationService.getCurrentUser().get());
                    menu.setActive(true);
                    menu.getPortails().add(portailService.getPortail(id_portail));
                    menu.setGroupeMenu(groupMenu1);
                    menu=menuService.add(menu);
                    portailService.getPortail(id_portail).getMenus().add(menu);
                    groupMenu1.getSous_menus().add(menu);

                    //tracer l'ajout de ce menu dans la table Modification
                    StringBuilder s= new StringBuilder(new String());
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
                        modification.getPortails().add(p);
                        s.append(", ").append(p.getNom());
                    }
                    String desc=(menu.getPortails().size()<=1 ? "le portail " : "les portails ");
                    modification.setDescription("l'ajout du menu "+menu.getTitle()+" dans "+desc+s);
                    modificationService.addModification(modification);
                }else {
                    recursiveaddGroupMenu(groupMenu1.getId(), sousMenu, portailService.getPortail(id_portail).getId());
                }
            }
        }
        groupMenuService.addGroupMenu(groupMenu1);


    }


    public void recursiveaddGroupMenutoPortail(Long id_portail,Map<Object,Object> groupMenu,Long id_parent) {
        if(id_parent==null){
            Portail portail = portailService.getPortail(id_portail);
            try {
                GroupMenu groupMenu1 = groupMenuService.getGroupMenuById(Long.valueOf(String.valueOf(groupMenu.get("id")))).get();
                groupMenu1.setTitle(groupMenu.get("titre").toString());
                groupMenu1.setParent(null);
                groupMenu1.setActive(true);
                groupMenu1.setCreePar(authenticationService.getCurrentUser().get());
                groupMenu1.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
                groupMenu1.setRole(null);
                groupMenu1.setSous_menus(new ArrayList<AbstractMenu>());
                groupMenu1 = groupMenuService.addGroupMenu(groupMenu1);
                portail.getGroupMenu().add(groupMenu1);
                if (groupMenu.get("sous_menus") != null) {
                    for (Map<Object, Object> entry : (List<Map<Object, Object>>) groupMenu.get("sous_menus")) {
                        recursiveaddGroupMenutoPortail(portail.getId(), entry, groupMenu1.getId());
                    }
                }

            }catch (Exception e){
                GroupMenu groupMenu1 = new GroupMenu();
                groupMenu1.setTitle(groupMenu.get("titre").toString());
                groupMenu1.setParent(null);
                groupMenu1.setActive(true);
                groupMenu1.setCreePar(authenticationService.getCurrentUser().get());
                groupMenu1.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
                groupMenu1.setRole(null);
                groupMenu1.setSous_menus(new ArrayList<AbstractMenu>());
                groupMenu1 = groupMenuService.addGroupMenu(groupMenu1);
                portail.getGroupMenu().add(groupMenu1);
                if (groupMenu.get("sous_menus") != null) {
                    for (Map<Object, Object> entry : (List<Map<Object, Object>>) groupMenu.get("sous_menus")) {
                        recursiveaddGroupMenutoPortail(portail.getId(), entry, groupMenu1.getId());
                    }
                }

            }
        }else{
            if(groupMenu.containsKey("url")){
                try {
                    Menu menu = menuService.getMenuById(Long.valueOf(String.valueOf(groupMenu.get("id"))));
                    menu.setTitle(groupMenu.get("titre").toString());
                    menu.setUrl(groupMenu.get("url").toString());
                    menu.setRole(null);
                    menu.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
                    menu.setCreePar(authenticationService.getCurrentUser().get());
                    menu.setActive(true);
                    Portail portail = portailService.getPortail(id_portail);
                    menu.getPortails().add(portail);
                    GroupMenu parentGroupMenu = groupMenuService.getGroupMenuById(id_parent).get();
                    menu.setGroupeMenu(parentGroupMenu);
                    menu = menuService.add(menu);
                    parentGroupMenu.getSous_menus().add(menu);
                    groupMenuService.addGroupMenu(parentGroupMenu);
                }catch (Exception e) {
                    Menu menu = new Menu();
                    menu.setTitle(groupMenu.get("titre").toString());
                    menu.setUrl(groupMenu.get("url").toString());
                    menu.setRole(null);
                    menu.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
                    menu.setCreePar(authenticationService.getCurrentUser().get());
                    menu.setActive(true);
                    Portail portail = portailService.getPortail(id_portail);
                    menu.getPortails().add(portail);
                    GroupMenu parentGroupMenu = groupMenuService.getGroupMenuById(id_parent).get();
                    menu.setGroupeMenu(parentGroupMenu);
                    menu = menuService.add(menu);
                    parentGroupMenu.getSous_menus().add(menu);
                    groupMenuService.addGroupMenu(parentGroupMenu);
                }
            }else {
                try {
                    GroupMenu parentGroupMenu = groupMenuService.getGroupMenuById(id_parent).get();
                    GroupMenu groupMenu1 = groupMenuService.getGroupMenuById(Long.valueOf(String.valueOf(groupMenu.get("id")))).get();
                    groupMenu1.setTitle(groupMenu.get("titre").toString());
                    groupMenu1.setParent(parentGroupMenu);
                    groupMenu1.setActive(true);
                    groupMenu1.setCreePar(authenticationService.getCurrentUser().get());
                    groupMenu1.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
                    groupMenu1.setRole(null);
                    groupMenu1.setSous_menus(new ArrayList<AbstractMenu>());
                    groupMenu1 = groupMenuService.addGroupMenu(groupMenu1);
                    parentGroupMenu.getSous_menus().add(groupMenu1);
                    groupMenuService.addGroupMenu(parentGroupMenu);
                    if (groupMenu.get("sous_menus") != null) {
                        for (Map<Object, Object> entry : (List<Map<Object, Object>>) groupMenu.get("sous_menus")) {
                            recursiveaddGroupMenutoPortail(id_portail, entry, groupMenu1.getId());
                        }
                    }
                }catch (Exception e){
                    GroupMenu parentGroupMenu = groupMenuService.getGroupMenuById(id_parent).get();
                    GroupMenu groupMenu1 = new GroupMenu();
                    groupMenu1.setTitle(groupMenu.get("titre").toString());
                    groupMenu1.setParent(parentGroupMenu);
                    groupMenu1.setActive(true);
                    groupMenu1.setCreePar(authenticationService.getCurrentUser().get());
                    groupMenu1.setMenuOrder(Integer.parseInt(groupMenu.get("menuOrder").toString()));
                    groupMenu1.setRole(null);
                    groupMenu1.setSous_menus(new ArrayList<AbstractMenu>());
                    groupMenu1 = groupMenuService.addGroupMenu(groupMenu1);
                    parentGroupMenu.getSous_menus().add(groupMenu1);
                    groupMenuService.addGroupMenu(parentGroupMenu);
                    if (groupMenu.get("sous_menus") != null) {
                        for (Map<Object, Object> entry : (List<Map<Object, Object>>) groupMenu.get("sous_menus")) {
                            recursiveaddGroupMenutoPortail(id_portail, entry, groupMenu1.getId());
                        }
                    }
                }
            }
        }
    }


    @PostMapping("/validate-task")
    public ResponseEntity<?> validateTaskPortail(@RequestBody Map<Object,Object> o) {
        Map<Object, Object> map =(Map<Object, Object>) o.get("content");
        if(portailService.findByNom(map.get("nom").toString())!=null){
            List<Role> roles = new ArrayList<>();
            Portail portail = portailService.findByNom(map.get("nom").toString());
            portail.setNom(map.get("nom").toString());
            if (map.get("role") != null) {
                ((List<Map<Object,String>>) map.get("role")).forEach(roleMap -> {
                    System.out.println("nom du role : " + roleMap.get("nom").toString());
                    try {
                        Role roleFromDb = roleRepository.findByNom(roleMap.get("nom").toString());
                        System.out.println("le role " + roleFromDb.getNom() + " est deja present");

                        roles.add(roleFromDb);
                    } catch (Exception e) {
                        Role role = new Role();
                        role.setNom(roleMap.get("nom").toString());
                        role = roleRepository.save(role);
                        System.out.println("le role " + role.getNom() + " a été créé");
                        roles.add(role);
                    }
                });
            }
            portail.setRole(roles);
            portail.setIsValid(authenticationService.getCurrentUser().get().getRole() == com.pfe.backend.user.Role.ADMIN ? typeValidate.VALIDATE : typeValidate.WAITING);
            portail.setDate_creation(LocalDateTime.now());
            portail.setUtilisateur(authenticationService.getCurrentUser().get());
            portail.setIsActive(true);
            portail.setGroupMenu(new ArrayList<GroupMenu>());
            portail.setMenus(new ArrayList<Menu>());
            portail=portailService.savePortail(portail);
            for(Map<Object, Object> entry : (List<Map<Object, Object>>) map.get("groupMenu")) {
                recursiveaddGroupMenutoPortail(portail.getId(), entry, null);
            }
            for(Map<Object,Object> change : (List<Map<Object, Object>>) map.get("Changes")){
               Modification modification = new Modification();
                modification.getPortails().add(portail);
                LocalDateTime currentDateTime = LocalDateTime.now();
                modification.setDate_creation(currentDateTime);
                modification.setUser(authenticationService.getCurrentUser().get());
                modification.setAction(change.get("action").toString());
                modification.setPortail_name(portail.getNom());
                modification.setDescription(change.get("description").toString());
                modification.setMenu_name(change.get("object").toString());
                Menu menu = menuService.getMenuByTitle(change.get("object").toString());
                modification.getMenus().add(menu);
                modificationService.addModification(modification);
            }
            Chatbot_messages_store chatbotMessagesStore = chatbotMessagesStoreService.getMessageById(Integer.valueOf(o.get("id_message").toString()));
            chatbotMessagesStore.setValidated(true);
            chatbotMessagesStoreService.save(chatbotMessagesStore);
        }else {
            Portail portail = new Portail();
            ArrayList<Role> roles = new ArrayList<>();
            portail.setNom(map.get("nom").toString());
            portail.setIsValid(authenticationService.getCurrentUser().get().getRole() == com.pfe.backend.user.Role.ADMIN ? typeValidate.VALIDATE : typeValidate.WAITING);
            if (map.get("role") != null) {
                ((List<Map<Object,String>>) map.get("role")).forEach(roleMap -> {
                    System.out.println("nom du role : " + roleMap.get("nom").toString());
                    try {
                        Role roleFromDb = roleRepository.findByNom(roleMap.get("nom").toString());
                        System.out.println("le role " + roleFromDb.getNom() + " est deja present");

                        roles.add(roleFromDb);
                    } catch (Exception e) {
                        Role role = new Role();
                        role.setNom(roleMap.get("nom").toString());
                        role = roleRepository.save(role);
                        System.out.println("le role " + role.getNom() + " a été créé");
                        roles.add(role);
                    }
                });
            }
            portail.setRole(roles);
            portail.setDate_creation(LocalDateTime.now());
            portail.setUtilisateur(authenticationService.getCurrentUser().get());
            portail.setIsActive(true);
            portail = portailService.savePortail(portail);

            // Tracer l'ajout du portail dans la table Modification
            Modification modification = new Modification();
            modification.getPortails().add(portail);
            LocalDateTime currentDateTime = LocalDateTime.now();
            modification.setDate_creation(currentDateTime);
            modification.setUser(authenticationService.getCurrentUser().get());
            modification.setAction("Create");
            modification.setPortail_name(portail.getNom());
            modification.setDescription("Ajout du portail " + portail.getNom());
            modification.setMenu_name(null);
            modificationService.addModification(modification);
            if (map.get("groupMenu") != null) {
                List<Map<Object, Object>> groupMenu = (List<Map<Object, Object>>) map.get("groupMenu");
                for (Map<Object, Object> entry : groupMenu) {
                    recursiveaddGroupMenu(null, entry, portail.getId());
                }
            }
            List<Map<Object, Object>> groupMenu = (List<Map<java.lang.Object, java.lang.Object>>) map.get("groupMenu");
            if(!groupMenu.isEmpty()) {
                for (Map<Object, Object> entry : groupMenu) {
                    System.out.println(entry);
                }
            }
            System.out.println("id message :"+Integer.valueOf(o.get("id_message").toString()));
            Chatbot_messages_store chatbotMessagesStore = chatbotMessagesStoreService.getMessageById(Integer.valueOf(o.get("id_message").toString()));
            chatbotMessagesStore.setValidated(true);
            chatbotMessagesStoreService.save(chatbotMessagesStore);

        }
        return ResponseEntity.ok("tache valide");
    }
}