package com.pfe.backend.Repo;

import com.pfe.backend.Entities.Menu;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepo extends JpaRepository<Menu, Integer> {
}
