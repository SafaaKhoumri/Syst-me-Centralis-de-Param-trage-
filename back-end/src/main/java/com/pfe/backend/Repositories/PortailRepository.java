package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Entities.Portail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PortailRepository extends JpaRepository <Portail ,Long> {

    List<Portail> findByGroupMenu(GroupMenu groupMenu);
}
