package com.ego.auth.controller;

import com.ego.auth.domain.dto.LoginDTO;
import com.ego.auth.domain.dto.RegisterDTO;
import com.ego.auth.domain.vo.LoginVO;
import com.ego.auth.service.AuthService;
import com.ego.common.core.result.Result;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "认证管理")
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "用户登录")
    @PostMapping("/login")
    public Result<LoginVO> login(@Valid @RequestBody LoginDTO dto) {
        return Result.success(authService.login(dto));
    }

    @Operation(summary = "用户注册")
    @PostMapping("/register")
    public Result<Void> register(@Valid @RequestBody RegisterDTO dto) {
        authService.register(dto);
        return Result.success();
    }

    @Operation(summary = "用户登出")
    @PostMapping("/logout")
    public Result<Void> logout() {
        authService.logout();
        return Result.success();
    }

    @Operation(summary = "获取图形验证码")
    @GetMapping("/captcha")
    public Result<String> getCaptcha(@RequestParam String phone) {
        return Result.success(authService.getCaptcha(phone));
    }

    @Operation(summary = "获取图像验证码")
    @GetMapping("/image-captcha")
    public Result<Map<String, String>> getImageCaptcha() {
        return Result.success(authService.getImageCaptcha());
    }

    @Operation(summary = "发送短信验证码")
    @PostMapping("/sms-code")
    public Result<Void> sendSmsCode(@RequestParam String phone) {
        authService.sendSmsCode(phone);
        return Result.success();
    }
}
