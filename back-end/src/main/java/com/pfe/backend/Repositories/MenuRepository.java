
package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.Menu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MenuRepository extends JpaRepository<Menu, Long> {
    public Menu findByMenuOrder(int order);
    public List<Menu> findByGroupeMenuId(Long id);
    @Query("SELECT m FROM Menu m WHERE m.title = ?1")
    public Menu findByTitle(String title);
}
