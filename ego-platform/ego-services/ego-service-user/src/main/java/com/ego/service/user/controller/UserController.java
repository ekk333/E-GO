package com.ego.service.user.controller;

import com.ego.common.core.result.Result;
import com.ego.service.user.domain.entity.User;
import com.ego.service.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "用户管理")
@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @Operation(summary = "根据ID获取用户")
    @GetMapping("/{id}")
    public Result<User> getById(@PathVariable Long id) {
        return Result.success(userService.getById(id));
    }

    @Operation(summary = "根据用户名获取用户")
    @GetMapping("/username/{username}")
    public Result<User> getByUsername(@PathVariable String username) {
        return Result.success(userService.getByUsername(username));
    }

    @Operation(summary = "根据手机号获取用户")
    @GetMapping("/phone/{phone}")
    public Result<User> getByPhone(@PathVariable String phone) {
        return Result.success(userService.getByPhone(phone));
    }
}
