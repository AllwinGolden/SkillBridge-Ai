
package com.skillbridge.skillbridge_ai.dto;

import lombok.Getter;

@Getter
public class VerifyOtpRequest {

    private String email;
    private String otp;

    public VerifyOtpRequest() {
    }

    public String email() {
        return email;
    }

    public String otp() {
        return otp;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setOtp(String otp) {
        this.otp = otp;
    }
}
