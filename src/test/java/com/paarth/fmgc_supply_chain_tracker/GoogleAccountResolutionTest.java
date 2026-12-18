package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GoogleAccountResolutionTest {
    private final AppUserRepository users = mock(AppUserRepository.class);
    private final PasswordEncoder passwords = mock(PasswordEncoder.class);
    private final AccountService accounts = new AccountService(users, passwords);

    @Test
    void existingGoogleEmailKeepsItsSavedRoleWhenRoleMatches() {
        AppUser existing = user(AppUser.Role.MILL);
        when(users.findByEmailIgnoreCase(existing.getEmail())).thenReturn(Optional.of(existing));

        assertSame(existing, accounts.resolveGoogleUser(existing.getEmail(), "Ignored Name", "MILL"));
        verify(users, never()).save(any());
    }

    @Test
    void existingGoogleEmailCannotSilentlySwitchToAnotherRole() {
        AppUser existing = user(AppUser.Role.LOGISTICS);
        when(users.findByEmailIgnoreCase(existing.getEmail())).thenReturn(Optional.of(existing));

        assertThrows(AccountService.GoogleRoleMismatchException.class,
                () -> accounts.resolveGoogleUser(existing.getEmail(), "Ignored Name", "MILL"));
        verify(users, never()).save(any());
    }

    @Test
    void pendingRoleCreatesTheMatchingIncompleteAccount() {
        when(users.findByEmailIgnoreCase("new@example.test")).thenReturn(Optional.empty());
        when(passwords.encode(any())).thenReturn("encoded");
        when(users.save(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AppUser created = accounts.resolveGoogleUser("NEW@example.test", "New User", "LOGISTICS");

        assertEquals(AppUser.Role.LOGISTICS, created.getRole());
        assertEquals("new@example.test", created.getEmail());
        assertNull(created.getVehicleNumber());
        assertNull(created.getContractorName());
    }

    @Test
    void loginGoogleWithoutAccountDoesNotProvisionAUser() {
        when(users.findByEmailIgnoreCase("new@example.test")).thenReturn(Optional.empty());

        assertThrows(AccountService.NoGoogleAccountException.class,
                () -> accounts.resolveGoogleUser("new@example.test", "New User", null));
        verify(users, never()).save(any());
    }

    private AppUser user(AppUser.Role role) {
        return new AppUser("existing@example.test", "hash", role, "Existing User",
                null, null, null, null, null, null);
    }
}
