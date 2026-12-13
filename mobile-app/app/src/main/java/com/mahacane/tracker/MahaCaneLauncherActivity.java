package com.mahacane.tracker;

import android.net.Uri;
import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/**
 * Trusted Web Activity (TWA) Launcher for MahaCane Tracker.
 * Opens the connected Spring Boot web application in fullscreen Chrome Custom Tabs
 * so the mobile app shares identical UI/UX, sessions, OAuth, and real-time SQLite data.
 */
public class MahaCaneLauncherActivity extends LauncherActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    protected Uri getLaunchingUrl() {
        Uri uri = super.getLaunchingUrl();
        return uri != null ? uri : Uri.parse(getString(R.string.launchUrl));
    }
}
