
package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.Menu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MenuRepository extends JpaRepository<Menu, Long> {
    public Menu findByMenuOrder(int order);
    public List<Menu> findByGroupeMenuId(Long id);
}
