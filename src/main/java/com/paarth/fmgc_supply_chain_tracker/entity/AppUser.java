package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "app_users")
public class AppUser implements UserDetails {
    public enum Role { FARMER, LOGISTICS, MILL }

    @Id
    @Column(columnDefinition = "VARCHAR(36)")
    private String id = UUID.randomUUID().toString();
    @Column(nullable = false, unique = true)
    private String email;
    @Column(nullable = false)
    private String password;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;
    @Column(nullable = false)
    private String displayName;
    private String farmerId;
    private String plotAddress;
    private String vehicleNumber;
    private String contractorName;
    private String millName;
    private String millLicense;
    private String millId;
    private String mobileNumber;
    @Column(name = "avatar_data", columnDefinition = "BLOB")
    private byte[] avatarData;
    private String avatarContentType;

    protected AppUser() {}

    public AppUser(String email, String password, Role role, String displayName,
                   String farmerId, String plotAddress, String vehicleNumber,
                   String contractorName, String millName, String millLicense) {
        this.email = email;
        this.password = password;
        this.role = role;
        this.displayName = displayName;
        this.farmerId = farmerId;
        this.plotAddress = plotAddress;
        this.vehicleNumber = vehicleNumber;
        this.contractorName = contractorName;
        this.millName = millName;
        this.millLicense = millLicense;
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public Role getRole() { return role; }
    public String getDisplayName() { return displayName; }
    public String getFarmerId() { return farmerId; }
    public void setFarmerId(String farmerId) { this.farmerId = farmerId; }
    public String getPlotAddress() { return plotAddress; }
    public String getVehicleNumber() { return vehicleNumber; }
    public String getContractorName() { return contractorName; }
    public String getMillName() { return millName; }
    public String getMillLicense() { return millLicense; }
    public String getMillId() { return millId; }
    public void setMillId(String millId) { this.millId = millId; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public byte[] getAvatarData() { return avatarData; }
    public void setAvatarData(byte[] avatarData) { this.avatarData = avatarData; }
    public String getAvatarContentType() { return avatarContentType; }
    public void setAvatarContentType(String avatarContentType) { this.avatarContentType = avatarContentType; }
    public boolean hasAvatar() { return avatarData != null && avatarData.length > 0 && avatarContentType != null && !avatarContentType.isBlank(); }

    public void updateProfileDetails(String farmerId, String plotAddress, String vehicleNumber,
                                    String contractorName, String millName, String millLicense) {
        this.farmerId = farmerId;
        this.plotAddress = plotAddress;
        this.vehicleNumber = vehicleNumber;
        this.contractorName = contractorName;
        this.millName = millName;
        this.millLicense = millLicense;
    }

    @Override public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
    @Override public String getUsername() { return email; }
    @Override public String getPassword() { return password; }
    @Override public boolean isAccountNonExpired() { return true; }
    @Override public boolean isAccountNonLocked() { return true; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled() { return true; }
}
