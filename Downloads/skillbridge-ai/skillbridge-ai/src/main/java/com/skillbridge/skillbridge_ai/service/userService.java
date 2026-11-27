
package com.skillbridge.skillbridge_ai.service;

import com.skillbridge.skillbridge_ai.entity.user;
import com.skillbridge.skillbridge_ai.entity.user;

public interface userService {

    user registerUser(String name, String email, String passwordHash);
    user loginUser(String email, String password);
    user getUserById(Long id);
    user updateUser(Long id, String name, String email);
    void deleteUser(Long id);
    user getUserByEmail(String email);
}
