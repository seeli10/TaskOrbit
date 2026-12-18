package com.taskorbit.model;

import jakarta.validation.constraints.NotBlank;

/** Login request body sent by the React form: { "username": "...", "password": "..." } */
public class User {

    @NotBlank(message = "Please enter both username and password.")
    private String username;

    @NotBlank(message = "Please enter both username and password.")
    private String password;

    public User() {}

    public User(String username, String password) {
        this.username = username;
        this.password = password;
    }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
