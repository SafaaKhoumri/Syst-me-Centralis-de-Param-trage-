
package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.Menu;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepository extends JpaRepository<Menu, Long> {
    public Menu findByMenuOrder(int order);
}
