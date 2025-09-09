package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Entities.Menu;
import com.pfe.backend.Entities.Portail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PortailRepository extends JpaRepository <Portail ,Long> {

    List<Portail> findByGroupMenu(GroupMenu groupMenu);
    public List<Portail> findByMenus(Menu menu);
    public List<Portail> findByUtilisateurId(Long utilisateurId);
    public List<Portail> findByNomContainingIgnoreCase(String nom);
    public boolean existsByNom(String nom);
    public boolean existsByNomAndIdNot(String nom, Long id);
    public Portail findByNom(String nom);
}
