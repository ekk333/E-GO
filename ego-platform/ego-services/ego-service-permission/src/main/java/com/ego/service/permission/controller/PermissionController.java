package com.ego.service.permission.controller;

import com.ego.common.core.result.Result;
import com.ego.service.permission.domain.entity.Menu;
import com.ego.service.permission.service.MenuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Tag(name = "权限管理")
@RestController
@RequestMapping("/permission")
@RequiredArgsConstructor
public class PermissionController {

    private final MenuService menuService;

    @Operation(summary = "获取用户菜单")
    @GetMapping("/menus/{userId}")
    public Result<List<Menu>> getUserMenus(@PathVariable Long userId) {
        return Result.success(menuService.getUserMenus(userId));
    }

    @Operation(summary = "获取用户权限")
    @GetMapping("/permissions/{userId}")
    public Result<List<String>> getUserPermissions(@PathVariable Long userId) {
        return Result.success(menuService.getUserPermissions(userId));
    }

    @Operation(summary = "获取菜单详情")
    @GetMapping("/menu/{id}")
    public Result<Menu> getMenuById(@PathVariable Long id) {
        return Result.success(menuService.getById(id));
    }
}
