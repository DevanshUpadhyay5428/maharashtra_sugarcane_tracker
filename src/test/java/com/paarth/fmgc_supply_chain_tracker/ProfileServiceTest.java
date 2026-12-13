package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.service.ProfileService;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProfileServiceTest {
    private final AppUserRepository users = mock(AppUserRepository.class);
    private final ProfileService profiles = new ProfileService(users, mock(com.paarth.fmgc_supply_chain_tracker.service.AccountService.class));

    @Test
    void createsSafeRoleSpecificViewFromFormAndGooglePrincipals() {
        AppUser farmer = user(AppUser.Role.FARMER, "Asha Patil", "asha@example.test", "F-17", "Satara plot");
        var formView = profiles.currentProfile(new UsernamePasswordAuthenticationToken(
                farmer, farmer.getPassword(), farmer.getAuthorities()));
        assertEquals("AP", formView.initials());
        assertEquals("Farmer", formView.roleLabel());
        assertEquals("Satara plot", formView.details().get(1).value());
        assertFalse(Arrays.stream(ProfileService.ProfileView.class.getRecordComponents())
                .anyMatch(component -> component.getName().equals("id") || component.getName().equals("password")));

        AppUser googleFarmer = user(AppUser.Role.FARMER, "Google User", "google@example.test", null, null);
        when(users.findByEmailIgnoreCase(googleFarmer.getEmail())).thenReturn(Optional.of(googleFarmer));
        var google = new DefaultOAuth2User(List.of(new SimpleGrantedAuthority("ROLE_FARMER")),
                Map.of("sub", "google-sub", "email", googleFarmer.getEmail()), "sub");
        var googleView = profiles.currentProfile(new UsernamePasswordAuthenticationToken(google, "n/a", google.getAuthorities()));
        verify(users).findByEmailIgnoreCase(googleFarmer.getEmail());
        assertEquals("Farmer", googleView.roleLabel());
        assertEquals("Not provided yet", googleView.details().getFirst().value());
    }

    private static AppUser user(AppUser.Role role, String name, String email, String farmerId, String plotAddress) {
        return new AppUser(email, "test-password-hash", role, name, farmerId, plotAddress,
                null, null, null, null);
    }
}
