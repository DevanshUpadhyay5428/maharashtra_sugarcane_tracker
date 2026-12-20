package com.paarth.fmgc_supply_chain_tracker.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.nio.file.Path;
import java.nio.file.Paths;

@Component
public class DatabaseLocationLogger implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DatabaseLocationLogger.class);

    private final String url;
    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    public DatabaseLocationLogger(@Value("${spring.datasource.url}") String url,
                                  DataSource dataSource, JdbcTemplate jdbcTemplate) {
        this.url = url;
        this.dataSource = dataSource;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        if (url.startsWith("jdbc:postgresql:")) {
            log.info("PostgreSQL datasource configured");
        } else if (url.contains("::memory:")) {
            log.info("SQLite database: in-memory (jdbc:sqlite::memory:)");
            return;
        } else {
            String filePart = url.startsWith("jdbc:sqlite:") ? url.substring("jdbc:sqlite:".length()) : url;
            Path dbFile = Paths.get(filePart);
            if (!dbFile.isAbsolute()) {
                dbFile = Paths.get("").toAbsolutePath().resolve(dbFile).normalize();
            }
            log.info("SQLite database file: {}", dbFile.toAbsolutePath());
        }
        try {
            Long count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM app_users", Long.class);
            log.info("app_users row count: {}", count);
        } catch (Exception ex) {
            log.warn("Could not read app_users row count: {}", ex.getMessage());
        }
    }
}
