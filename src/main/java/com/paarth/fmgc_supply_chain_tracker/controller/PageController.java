package com.paarth.fmgc_supply_chain_tracker.controller;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.ui.Model;
import org.springframework.security.core.Authentication;
import com.paarth.fmgc_supply_chain_tracker.service.FarmerPayoutService;
import com.paarth.fmgc_supply_chain_tracker.service.ProfileService;
import com.paarth.fmgc_supply_chain_tracker.config.SecurityConfig;
import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class PageController {

    private final ObjectProvider<ClientRegistrationRepository> registrations;
    private final ProfileService profiles;
    private final FarmerPayoutService payouts;

    public PageController(ObjectProvider<ClientRegistrationRepository> registrations, ProfileService profiles, FarmerPayoutService payouts) {
        this.registrations = registrations;
        this.profiles = profiles;
        this.payouts = payouts;
    }

    @GetMapping("/")
    public String dashboardEntry() {
        return "home";
    }

    @GetMapping("/dashboard")
    public String dashboard(Authentication authentication, Model model) {
        var profile = profiles.currentProfile(authentication);
        model.addAttribute("profile", profile);
        if ("FARMER".equals(profile.roleCode())) {
            model.addAttribute("confirmedPayouts", payouts.confirmedPayoutsForFarmer(profile.email()));
        }
        return "layout";
    }

    @GetMapping("/analytics")
    public String analytics() {
        return "landing";
    }

    @GetMapping("/login")
    public String login(Model model) {
        model.addAttribute("googleSignInEnabled", SecurityConfig.isGoogleConfigured(registrations.getIfAvailable()));
        return "login";
    }

    @GetMapping("/signup")
    public String signup(@RequestParam(required = false) String role, Model model) {
        AppUser.Role selected = validRole(role);
        model.addAttribute("selectedRole", selected == null ? null : selected.name());
        return "signup-role";
    }

    @GetMapping("/signup/details")
    public String signupDetails(@RequestParam(required = false) String role, Model model) {
        AppUser.Role selected = validRole(role);
        if (selected == null) return "redirect:/signup";
        model.addAttribute("role", selected.name());
        model.addAttribute("roleLabel", roleLabel(selected));
        model.addAttribute("googleSignInEnabled", SecurityConfig.isGoogleConfigured(registrations.getIfAvailable()));
        return "signup-details";
    }

    @GetMapping("/signup/complete")
    public String signupComplete(Authentication authentication, Model model) {
        var user = profiles.currentUser(authentication);
        if (user == null) return "redirect:/login?error=role";
        if (profiles.isComplete(authentication)) return "redirect:/dashboard";
        model.addAttribute("profile", profiles.currentProfile(authentication));
        model.addAttribute("role", user.getRole().name());
        model.addAttribute("farmerId", user.getFarmerId());
        model.addAttribute("plotAddress", user.getPlotAddress());
        model.addAttribute("vehicleNumber", user.getVehicleNumber());
        model.addAttribute("contractorName", user.getContractorName());
        model.addAttribute("millName", user.getMillName());
        model.addAttribute("millLicense", user.getMillLicense());
        return "signup-complete";
    }

    @GetMapping("/auth")
    public String auth(@RequestParam(required = false) String mode,
                       @RequestParam(required = false) String role) {
        if ("register".equalsIgnoreCase(mode)) {
            AppUser.Role selected = validRole(role);
            return selected == null ? "redirect:/signup" : "redirect:/signup?role=" + selected.name();
        }
        return "redirect:/login";
    }

    private AppUser.Role validRole(String value) {
        try { return AppUser.Role.valueOf(value == null ? "" : value.trim().toUpperCase(java.util.Locale.ROOT)); }
        catch (IllegalArgumentException invalid) { return null; }
    }

    private String roleLabel(AppUser.Role role) {
        return switch (role) { case FARMER -> "Farmer"; case LOGISTICS -> "Transporter / Logistics"; case MILL -> "Sugar mill operator"; };
    }

    @GetMapping("/portal/farmer")
    public String farmerPortal() {
        return "farmer-portal";
    }

    @GetMapping("/portal/logistics")
    public String logisticsPortal() {
        return "logistics-portal";
    }

    @GetMapping("/portal/mill")
    public String millPortal() {
        return "mill-portal";
    }

    @GetMapping("/route-tracker")
    public String routeTracker() {
        return "route-tracker";
    }

    @GetMapping("/shipments")
    public String shipments() {
        return "shipments";
    }

    @GetMapping("/locations")
    public String locations() {
        return "locations";
    }

    @GetMapping("/alerts")
    public String alerts() {
        return "alerts";
    }
}
