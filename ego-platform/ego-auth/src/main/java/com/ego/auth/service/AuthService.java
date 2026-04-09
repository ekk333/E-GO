package com.ego.auth.service;

import com.ego.auth.domain.dto.LoginDTO;
import com.ego.auth.domain.dto.RegisterDTO;
import com.ego.auth.domain.vo.LoginVO;

import java.util.Map;

public interface AuthService {
    LoginVO login(LoginDTO dto);
    void register(RegisterDTO dto);
    void logout();
    String getCaptcha(String phone);
    void sendSmsCode(String phone);
    Map<String, String> getImageCaptcha();
}
