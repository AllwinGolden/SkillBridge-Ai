package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.skillbridge.skillbridge_ai.entity.user;
import com.skillbridge.skillbridge_ai.exception.EmailAlreadyExistsException;
import com.skillbridge.skillbridge_ai.repository.userRepository;
import com.skillbridge.skillbridge_ai.service.userService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.skillbridge.skillbridge_ai.exception.InvalidCredentialsException;

import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class UserServiceImplementation implements userService {

    private final userRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImplementation(
            userRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Register new user
    @Override
    @Transactional
    public user registerUser(
            String name,
            String email,
            String passwordHash) {

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException(
                    "Email is already registered"
            );
        }

        user newUser = new user();
        newUser.setName(name);
        newUser.setEmail(email);
        newUser.setPasswordHash(passwordHash);

        return userRepository.save(newUser);
    }
    @Override
    public user loginUser(String email, String password) {

        user existingUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException(
                        "Invalid email or password"
                ));

        if (!passwordEncoder.matches(
                password,
                existingUser.getPasswordHash())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        return existingUser;
    }
    @Override
    public user getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "User not found with id: " + id
                ));
    }

    @Override
    public user getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "User not found with email: " + email
                        ));
    }

    @Override
    @Transactional
    public user updateUser(Long id, String name, String email) {

        user existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException("User not found with id: " + id));

        Optional<user> userWithEmail = userRepository.findByEmail(email);

        if (userWithEmail.isPresent()
                && !userWithEmail.get().getId().equals(id)) {
            throw new EmailAlreadyExistsException(
                    "Email is already registered");
        }

        existingUser.setName(name);
        existingUser.setEmail(email);

        return userRepository.save(existingUser);
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {

        user existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "User not found with id: " + id
                        ));

        userRepository.delete(existingUser);
    }

}
