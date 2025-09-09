package com.pfe.backend.Service;

import com.pfe.backend.Entities.Modification;
import com.pfe.backend.Repositories.ModificationRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ModificationService {
    @Autowired
    ModificationRepo modificationRepo;
    public Modification addModification(Modification modification){
        return modificationRepo.save(modification);
    }
    public List<Modification> getAllModification(){
        return modificationRepo.findAll();
    }
}

