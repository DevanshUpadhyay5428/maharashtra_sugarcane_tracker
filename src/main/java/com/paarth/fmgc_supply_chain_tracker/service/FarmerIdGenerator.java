package com.paarth.fmgc_supply_chain_tracker.service;

import java.security.SecureRandom;

/**
 * Generates unique 10-character randomized Farmer IDs combining
 * uppercase letters, lowercase letters, digits, and symbols.
 */
public final class FarmerIdGenerator {

    public static final int LENGTH = 10;
    private static final String UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijkmnopqrstuvwxyz";
    private static final String DIGITS = "0123456789";
    private static final String SYMBOLS = "@#$%&*!-";
    private static final String ALL = UPPER + LOWER + DIGITS + SYMBOLS;
    private static final SecureRandom RANDOM = new SecureRandom();

    private FarmerIdGenerator() {}

    /** Generates a shuffled 10-character Farmer ID containing letters, numbers, and symbols. */
    public static String generate() {
        char[] chars = new char[LENGTH];
        chars[0] = pick(UPPER);
        chars[1] = pick(LOWER);
        chars[2] = pick(DIGITS);
        chars[3] = pick(SYMBOLS);
        for (int i = 4; i < LENGTH; i++) {
            chars[i] = pick(ALL);
        }
        for (int i = chars.length - 1; i > 0; i--) {
            int j = RANDOM.nextInt(i + 1);
            char tmp = chars[i];
            chars[i] = chars[j];
            chars[j] = tmp;
        }
        return new String(chars);
    }

    /** Checks whether a Farmer ID already matches the 10-character mixed format. */
    public static boolean isValidGeneratedId(String value) {
        if (value == null || value.length() != LENGTH) return false;
        boolean hasUpper = false, hasLower = false, hasDigit = false, hasSymbol = false;
        for (int i = 0; i < value.length(); i++) {
            char ch = value.charAt(i);
            if (Character.isWhitespace(ch)) return false;
            if (ch >= 'A' && ch <= 'Z') hasUpper = true;
            else if (ch >= 'a' && ch <= 'z') hasLower = true;
            else if (ch >= '0' && ch <= '9') hasDigit = true;
            else if (SYMBOLS.indexOf(ch) >= 0) hasSymbol = true;
            else return false;
        }
        return hasUpper && hasLower && hasDigit && hasSymbol;
    }

    private static char pick(String pool) {
        return pool.charAt(RANDOM.nextInt(pool.length()));
    }
}
