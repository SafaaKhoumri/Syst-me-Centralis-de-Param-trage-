package com.pfe.backend.Service;

import com.pfe.backend.Entities.Menu;
import com.pfe.backend.Repo.MenuRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MenuService {
    @Autowired
    MenuRepo menuRepo;
    public List<Menu> getAllMenus() {
        return menuRepo.findAll();
    }
    public Optional<Menu> getMenuById(int id) {
        return menuRepo.findById(id);
    }
    public Menu addMenu(Menu menu) {
        return menuRepo.save(menu);
    }
}
