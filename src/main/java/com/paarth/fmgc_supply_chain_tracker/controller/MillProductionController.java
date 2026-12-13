package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.MillProductionRecord;
import com.paarth.fmgc_supply_chain_tracker.service.MillProductionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/mill/ledger")
public class MillProductionController {
    private final MillProductionService service;
    public MillProductionController(MillProductionService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProductionRow> list(Authentication authentication) {
        return service.findForMill(emailOf(authentication)).stream().map(ProductionRow::from).toList();
    }

    @PutMapping
    public ProductionRow save(Authentication authentication, @Valid @RequestBody ProductionRequest row) {
        return ProductionRow.from(service.saveForMill(emailOf(authentication), row.year(), row.caneCrushedMt(),
                row.sugarMt(), row.ethanolKl(), row.bagasseMt(), row.molassesMt()));
    }

    @DeleteMapping("/{year}")
    public void delete(Authentication authentication,@PathVariable int year){service.deleteForMill(emailOf(authentication),year);}

    private String emailOf(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof AppUser user) return user.getEmail();
        if (principal instanceof OAuth2User user) return user.getAttribute("email");
        return authentication.getName();
    }

    public record ProductionRequest(@Min(2000) @Max(2040) int year,
                                    @NotNull @PositiveOrZero Long caneCrushedMt,
                                    @NotNull @PositiveOrZero Long sugarMt,
                                    @NotNull @PositiveOrZero Long ethanolKl,
                                    @NotNull @PositiveOrZero Long bagasseMt,
                                    @NotNull @PositiveOrZero Long molassesMt) {}

    public record ProductionRow(int year, long caneCrushedMt, long sugarMt, long ethanolKl,
                                long bagasseMt, long molassesMt) {
        private static ProductionRow from(MillProductionRecord record) {
            return new ProductionRow(record.getYear(), record.getCaneCrushedMt(), record.getSugarMt(),
                    record.getEthanolKl(), record.getBagasseMt(), record.getMolassesMt());
        }
    }
}
