package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.*;
import com.pfe.backend.Repositories.PortailRepository;
import com.pfe.backend.Repositories.RoleRepository;
import com.pfe.backend.Service.GroupMenuService;
import com.pfe.backend.Service.MenuService;
import com.pfe.backend.Service.ModificationService;
import com.pfe.backend.Service.PortailService;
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
            portail.setRole(roles);

            // Sauvegarder le portail
            Portail savedPortail = portailService.savePortail(portail);
            logger.info("Portail créé avec succès: {}", savedPortail.getId());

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

            // Retourner une réponse formatée cohérente avec getAll
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedPortail.getId());
            response.put("nom", savedPortail.getNom());
            response.put("name", savedPortail.getNom()); // Ajouter aussi 'name' pour la cohérence
            response.put("date_creation", savedPortail.getDate_creation());
            response.put("date", savedPortail.getDate_creation()); // Ajouter aussi 'date' pour la cohérence
            response.put("role", savedPortail.getRole());
            response.put("utilisateur", Map.of(
                    "id", savedPortail.getUtilisateur().getId(),
                    "fullname", savedPortail.getUtilisateur().getFullname()));

            return ResponseEntity.ok(response);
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
            role.setNom_Role(r.get("nom").toString());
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
                    portailService.deletePortail(id_portail);
                } else {
                    List<GroupMenu> groupMenus = portail.getGroupMenu().stream().filter(g-> g.getParent() == null).toList();
                    for (GroupMenu groupMenu : groupMenus) {
                        if (!groupMenu.getSous_menus().isEmpty()) {
                            for (AbstractMenu sousMenu : groupMenu.getSous_menus()) {
                                recursiveDelete(id_portail, sousMenu.getId());
                            }
                            entityManager.createNativeQuery(
                                            "DELETE FROM portail_group_menu WHERE group_menu_id = ?1")
                                    .setParameter(1, groupMenu.getId())
                                    .executeUpdate();
                            entityManager.createNativeQuery(
                                            "DELETE FROM group_menu WHERE id = ?1")
                                    .setParameter(1, groupMenu.getId())
                                    .executeUpdate();
                        } else {
                            entityManager.createNativeQuery(
                                            "DELETE FROM portail_group_menu WHERE group_menu_id = ?1")
                                    .setParameter(1, groupMenu.getId())
                                    .executeUpdate();
                            entityManager.createNativeQuery(
                                            "DELETE FROM group_menu WHERE id = ?1")
                                    .setParameter(1, groupMenu.getId())
                                    .executeUpdate();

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
                            entityManager.createNativeQuery(
                                            "DELETE FROM portail_group_menu WHERE group_menu_id = ?1")
                                    .setParameter(1, id)
                                    .executeUpdate();
                            entityManager.createNativeQuery(
                                            "DELETE FROM group_menu WHERE id = ?1")
                                    .setParameter(1, id)
                                    .executeUpdate();
                        } else {
                            entityManager.createNativeQuery(
                                            "DELETE FROM portail_group_menu WHERE group_menu_id = ?1")
                                    .setParameter(1, id)
                                    .executeUpdate();
                            entityManager.createNativeQuery(
                                            "DELETE FROM group_menu WHERE id = ?1")
                                    .setParameter(1, id)
                                    .executeUpdate();

                        }
                    } else{

                        entityManager.createNativeQuery(
                                        "DELETE FROM menu_portails WHERE menu_id = ?1")
                                .setParameter(1, id)
                                .executeUpdate();
                        entityManager.createNativeQuery(
                                        "DELETE FROM portail_menus WHERE menus_id = ?1")
                                .setParameter(1, id)
                                .executeUpdate();

                        entityManager.createNativeQuery(
                                        "DELETE FROM menu WHERE id = ?1")
                                .setParameter(1, id)
                                .executeUpdate();
                    }
                }



    }


    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePortail(@PathVariable Long id) {
        Optional<User> currentUser = authenticationService.getCurrentUser();
        Portail portail= portailService.getPortail(id);
        entityManager.createNativeQuery(
                        "DO $$ DECLARE r RECORD; BEGIN FOR r IN (SELECT conname FROM pg_constraint WHERE conrelid = 'modification_menu'::regclass AND contype = 'f') LOOP EXECUTE 'ALTER TABLE modification_menu DROP CONSTRAINT ' || quote_ident(r.conname); END LOOP; END $$;")
                .executeUpdate();
            System.out.println("oi");
            recursiveDelete(id,null);
        entityManager.createNativeQuery(
                        "DO $$ DECLARE r RECORD; BEGIN FOR r IN (SELECT conname FROM pg_constraint WHERE conrelid = 'modification_portails'::regclass AND contype = 'f') LOOP EXECUTE 'ALTER TABLE modification_portails DROP CONSTRAINT ' || quote_ident(r.conname); END LOOP; END $$;")
                .executeUpdate();

        entityManager.createNativeQuery(
                        "DELETE FROM portail_role WHERE portail_id = ?1")
                .setParameter(1, id)
                .executeUpdate();

        entityManager.createNativeQuery(
                        "DELETE FROM portail_group_menu WHERE portail_id = ?1")
                .setParameter(1, id)
                .executeUpdate();
        entityManager.createNativeQuery(
                        "DELETE FROM portail WHERE id = ?1")
                .setParameter(1, id)
                .executeUpdate();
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

    @GetMapping
    public List<Portail> getAllPortails() {
        return portailRepository.findAll();
    }

    @GetMapping("/u")
    public Optional<User> getUser() {
        return authenticationService.getCurrentUser();
    }

    @GetMapping("/getAll")
    public List<Map<Object, Object>> listPortail() {
        List<Map<Object, Object>> data = new ArrayList<>();

        for (Portail p : portailService.getAllPortail()) {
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
            data.add(portailMap);
        }
        return data;
    }
}