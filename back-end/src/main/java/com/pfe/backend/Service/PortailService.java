package com.pfe.backend.Service;

import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Entities.Menu;
import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Repositories.PortailRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PortailService {
    @Autowired
    PortailRepository portailRepo;

    public Optional<Portail> getPortail(Long id) {
        return portailRepo.findById(id);
    }

    public List<Portail> getAllPortail() {
        return portailRepo.findAll();
    }

    public Portail savePortail(Portail portail) {
        return portailRepo.save(portail);
    }

    public List<Portail> findByGroupMenu(GroupMenu groupMenu)
    {
        return portailRepo.findByGroupMenu(groupMenu);
    }

    public List<Portail> findByMenus(Menu menu)
    {
        return portailRepo.findByMenus(menu);
    }
}
